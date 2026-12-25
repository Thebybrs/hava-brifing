// scripts/lib/rss.ts — §4.2 RSS beslemelerini çekme ve ayrıştırma

import Parser from 'rss-parser';
import type { FeedSource } from '../config/sources';
import { PIPELINE_LIMITS } from '../config/limits';
import { fetchTextWithTimeout, HttpStatusError } from './http';
import { logger } from './logger';
import { normalizeItem, type NormalizedItem } from './normalize';
import { withRetry } from './retry';

export interface FeedFetchResult {
  feed: FeedSource;
  items: NormalizedItem[];
  error?: string;
}

const rssParser = new Parser({
  customFields: {
    item: [
      ['content:encoded', 'content:encoded'],
      ['description', 'description'],
      ['summary', 'summary'],
    ],
  },
});

/**
 * XML dizgesini ayrıştırıp normalize edilmiş öğeleri döndürür (testlerde de kullanılır).
 */
export async function parseFeedXml(
  xml: string,
  feed: FeedSource,
): Promise<NormalizedItem[]> {
  const cleanedXml = xml.replace(/^\uFEFF/, '').trimStart();
  const parsed = await rssParser.parseString(cleanedXml);
  const rawItems = Array.isArray(parsed.items) ? parsed.items : [];

  const normalized: NormalizedItem[] = [];
  for (const raw of rawItems) {
    const item = normalizeItem(raw, feed);
    if (item) {
      normalized.push(item);
      if (normalized.length >= feed.maxItems) {
        break;
      }
    }
  }
  return normalized;
}

async function fetchSingleFeed(
  feed: FeedSource,
  timeoutMs: number,
): Promise<NormalizedItem[]> {
  const { text } = await withRetry(
    () => fetchTextWithTimeout(feed.url, { timeoutMs }),
    {
      retries: PIPELINE_LIMITS.FEED_RETRIES,
      baseDelayMs: PIPELINE_LIMITS.FEED_RETRY_BASE_MS,
      onRetry: (err, attempt, delayMs) => {
        logger.warn(`RSS yeniden deneniyor (${feed.id}, deneme #${attempt})`, {
          delayMs,
          error: err instanceof Error ? err.message : String(err),
        });
      },
    },
  );
  return parseFeedXml(text, feed);
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function isGoogleNewsFeed(feed: FeedSource): boolean {
  return new URL(feed.url).hostname === 'news.google.com';
}

/** 4xx (429 hariç) kalıcı hatadır; 429, 5xx, zaman aşımı ve ağ hataları geçicidir. */
function isTransientError(err: unknown): boolean {
  if (err instanceof HttpStatusError) {
    return err.status === 429 || err.status >= 500;
  }
  return true;
}

export interface GoogleNewsFetchOptions {
  timeoutMs: number;
  gapMs?: number;
  retryDelaysMs?: readonly number[];
  budgetMs?: number;
}

/**
 * Google News kaynaklarını tek tek, aralıklı çeker. Geçici hata alanlar tur sonunda
 * artan beklemeyle yeniden denenir; böylece kısa süreli 503 tüm grubu düşürmez.
 */
async function fetchGoogleNewsFeeds(
  feeds: FeedSource[],
  opts: GoogleNewsFetchOptions,
): Promise<FeedFetchResult[]> {
  const gapMs = opts.gapMs ?? PIPELINE_LIMITS.GNEWS_REQUEST_GAP_MS;
  const retryDelays =
    opts.retryDelaysMs ?? PIPELINE_LIMITS.GNEWS_RETRY_DELAYS_MS;
  const budgetMs = opts.budgetMs ?? PIPELINE_LIMITS.GNEWS_RETRY_BUDGET_MS;
  const startedAt = Date.now();
  const results = new Map<string, FeedFetchResult>();
  let pending = feeds;

  for (let round = 0; pending.length > 0; round += 1) {
    const transient: FeedSource[] = [];
    for (const [idx, feed] of pending.entries()) {
      if (idx > 0) await sleep(gapMs);
      try {
        const { text } = await fetchTextWithTimeout(feed.url, {
          timeoutMs: opts.timeoutMs,
        });
        results.set(feed.id, { feed, items: await parseFeedXml(text, feed) });
      } catch (err) {
        results.set(feed.id, { feed, items: [], error: errorMessage(err) });
        if (isTransientError(err)) transient.push(feed);
        logger.warn(`Google News alınamadı (${feed.id}, tur #${round + 1})`, {
          error: errorMessage(err),
          ...(err instanceof HttpStatusError
            ? { finalUrl: err.finalUrl, retryAfter: err.retryAfter }
            : {}),
        });
      }
    }

    pending = transient;
    const delayMs = retryDelays[round];
    if (delayMs === undefined || Date.now() - startedAt + delayMs > budgetMs) {
      break;
    }
    if (pending.length > 0) await sleep(delayMs);
  }

  return feeds.map((feed) => results.get(feed.id)!);
}

/** Ana adres başarısızsa yayıncının kendi RSS adresini dener. */
async function tryFallbackUrl(
  result: FeedFetchResult,
  timeoutMs: number,
): Promise<FeedFetchResult> {
  const { feed, error } = result;
  if (!error || !feed.fallbackUrl) return result;
  try {
    const items = await fetchSingleFeed(
      { ...feed, url: feed.fallbackUrl },
      timeoutMs,
    );
    logger.info(`Yedek RSS adresi kullanıldı: ${feed.id}`, {
      url: feed.fallbackUrl,
      items: items.length,
    });
    return { feed, items };
  } catch (err) {
    logger.warn(`Yedek RSS adresi de alınamadı: ${feed.id}`, {
      error: errorMessage(err),
    });
    return result;
  }
}

/**
 * Tüm kaynakları çeker: Google News sırayla, diğerleri paralel.
 * Tek bir kaynağın hatası pipeline'ı DURDURMAZ.
 */
export async function fetchAllFeeds(
  feeds: FeedSource[],
  opts: GoogleNewsFetchOptions,
): Promise<FeedFetchResult[]> {
  const googleFeeds = feeds.filter(isGoogleNewsFeed);
  const directFeeds = feeds.filter((feed) => !isGoogleNewsFeed(feed));

  const [googleResults, directResults] = await Promise.all([
    fetchGoogleNewsFeeds(googleFeeds, opts),
    Promise.all(
      directFeeds.map(async (feed): Promise<FeedFetchResult> => {
        try {
          return { feed, items: await fetchSingleFeed(feed, opts.timeoutMs) };
        } catch (err) {
          return { feed, items: [], error: errorMessage(err) };
        }
      }),
    ),
  ]);

  const finalResults = await Promise.all(
    [...googleResults, ...directResults].map((res) =>
      tryFallbackUrl(res, opts.timeoutMs),
    ),
  );
  const byId = new Map(finalResults.map((res) => [res.feed.id, res]));

  return feeds.map((feed) => {
    const res = byId.get(feed.id)!;
    if (res.error) {
      logger.warn(`RSS kaynağı alınamadı: ${feed.id} (${feed.name})`, {
        error: res.error,
      });
    }
    return res;
  });
}
