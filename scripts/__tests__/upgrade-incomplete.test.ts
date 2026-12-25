import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Briefing, LlmBriefing } from '@shared/briefing.types';
import { briefingZod } from '@shared/briefing.zod';
import { FEEDS } from '../config/sources';
import type { NormalizedItem } from '../lib/normalize';
import {
  decideExistingBriefing,
  hasBetterCoverage,
  isBetterBriefing,
  isIncompleteBriefing,
} from '../lib/upgrade';

const mocks = vi.hoisted(() => ({
  readBriefing: vi.fn(),
  writeBriefing: vi.fn(),
  writeManifest: vi.fn(),
  fetchAllFeeds: vi.fn(),
  runStructuredStage: vi.fn(),
  notifyAll: vi.fn(),
  env: {} as Record<string, unknown>,
}));

vi.mock('../config/env', () => ({ loadEnv: () => mocks.env }));
vi.mock('../lib/storage', () => ({
  BRIEFINGS_DIR: '/yok',
  readBriefing: mocks.readBriefing,
  writeBriefing: mocks.writeBriefing,
}));
vi.mock('../lib/manifest', async (importOriginal) => {
  const original = await importOriginal<typeof import('../lib/manifest')>();
  return {
    ...original,
    readManifest: async () => original.createEmptyManifest(),
    writeManifest: mocks.writeManifest,
  };
});
vi.mock('../lib/rss', () => ({ fetchAllFeeds: mocks.fetchAllFeeds }));
vi.mock('../gemini/client', () => ({
  getLastSucceededModel: () => 'gemini-test',
}));
vi.mock('../gemini/structured', () => ({
  runStructuredStage: mocks.runStructuredStage,
}));
vi.mock('../notify', () => ({
  buildPayload: () => ({}),
  fetchLtfmSnapshot: async () => '',
  notifyAll: mocks.notifyAll,
}));

import { runFullPipeline } from '../generate-briefing';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const base: Briefing = briefingZod.parse(
  JSON.parse(
    readFileSync(
      path.resolve(__dirname, '../../public/data/briefings/2026-10-22.json'),
      'utf-8',
    ),
  ),
);

const TODAY = '2026-12-25';
const NOW = new Date('2026-12-25T11:44:00Z');
const FIRST_WINDOW_FROM = '2026-12-24T05:55:50.000Z';
const ENABLED = FEEDS.filter((f) => f.enabled);
const GNEWS_IDS = ENABLED.filter((f) =>
  f.url.startsWith('https://news.google.com/'),
).map((f) => f.id);

function existingBriefing(opts: {
  failed: string[];
  itemsUsed?: number;
  published?: number;
  model?: string;
}): Briefing {
  const b = structuredClone(base);
  const item = b.categories.commercial_aviation[0]!;
  return {
    ...b,
    date: TODAY,
    model: opts.model ?? 'gemini-3.5-flash-lite',
    window: { from: FIRST_WINDOW_FROM, to: '2026-12-25T05:55:50.000Z' },
    categories: {
      commercial_aviation: Array.from({ length: opts.published ?? 2 }, () =>
        structuredClone(item),
      ),
      accidents_and_incidents: [],
      piloting_and_ops: [],
      ai_developments: [],
    },
    meta: {
      ...b.meta,
      rss_feeds_ok: ENABLED.length - opts.failed.length,
      rss_feeds_failed: opts.failed,
      rss_items_used: opts.itemsUsed ?? 5,
    },
  };
}

function feedResults(failed: string[], publishedAt = NOW) {
  return ENABLED.map((feed, idx) => {
    if (failed.includes(feed.id)) return { feed, items: [], error: 'HTTP 503' };
    const item: NormalizedItem = {
      ref: '',
      feedId: feed.id,
      feedName: feed.name,
      group: feed.group,
      title: `benzersiz${idx} haber${idx} konu${idx}`,
      snippet: 'özet',
      url: `https://example.com/${feed.id}`,
      publishedAt,
    };
    return { feed, items: [item] };
  });
}

function llmBriefing(count: number): LlmBriefing {
  return {
    headline: 'Yenilenen manşet',
    tldr: ['a', 'b', 'c'],
    categories: {
      commercial_aviation: Array.from({ length: count }, (_, i) => ({
        headline: `Yeni haber ${i}`,
        summary: 'Özet',
        why_it_matters: 'Önem',
        importance: 3 as const,
        confidence: 'confirmed' as const,
        tags: [],
        source_ids: [`R00${i + 1}`],
        subcategory: 'boeing' as const,
        entities: [],
      })),
      accidents_and_incidents: [],
      piloting_and_ops: [],
      ai_developments: [],
      tupras_energy: [],
    },
  };
}

describe('upgrade.ts — eksik rapor kararları', () => {
  it('Google News kesintisi (tüm Google kaynakları yok) eksiktir, tek kaynak kaybı değildir', () => {
    expect(GNEWS_IDS).toHaveLength(11);
    expect(isIncompleteBriefing(existingBriefing({ failed: GNEWS_IDS }))).toBe(true);
    expect(isIncompleteBriefing(existingBriefing({ failed: ['hn_ai'] }))).toBe(false);
    expect(
      isIncompleteBriefing(existingBriefing({ failed: GNEWS_IDS.slice(0, 3) })),
    ).toBe(false);
    expect(
      isIncompleteBriefing(existingBriefing({ failed: GNEWS_IDS.slice(0, 4) })),
    ).toBe(true);
  });

  it('eksik raporu yalnızca kendi gününde yeniler, rss-fallback yükseltmesini korur', () => {
    const incomplete = existingBriefing({ failed: GNEWS_IDS });
    expect(decideExistingBriefing(incomplete, TODAY)).toBe('upgrade-sources');
    expect(decideExistingBriefing(incomplete, '2026-12-26')).toBe('keep');
    expect(decideExistingBriefing(existingBriefing({ failed: [] }), TODAY)).toBe('keep');
    expect(
      decideExistingBriefing(
        existingBriefing({ failed: [], model: 'rss-fallback' }),
        TODAY,
      ),
    ).toBe('upgrade-model');
  });

  it('kapsam karşılaştırması eşit veya daha zayıf adayı reddeder', () => {
    const existing = existingBriefing({ failed: GNEWS_IDS, itemsUsed: 15 });
    expect(hasBetterCoverage(existing, { feedsOk: ENABLED.length, itemsUsed: 60 })).toBe(true);
    expect(hasBetterCoverage(existing, { feedsOk: 6, itemsUsed: 60 })).toBe(false);
    expect(hasBetterCoverage(existing, { feedsOk: ENABLED.length, itemsUsed: 14 })).toBe(false);
    expect(
      isBetterBriefing(
        existing,
        existingBriefing({ failed: [], itemsUsed: 60, model: 'rss-fallback' }),
      ),
    ).toBe(false);
  });
});

describe('runFullPipeline — aynı gün yeniden çalışma', () => {
  let tmpDir: string;
  let outputPath: string;

  beforeEach(async () => {
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
    tmpDir = await mkdtemp(path.join(tmpdir(), 'hava-upgrade-'));
    outputPath = path.join(tmpDir, 'output');
    vi.stubEnv('GITHUB_OUTPUT', outputPath);
    for (const key of Object.keys(mocks.env)) delete mocks.env[key];
    Object.assign(mocks.env, {
      GEMINI_MODEL: 'gemini-test',
      SKIP_IF_EXISTS: true,
      ALLOW_RSS_FALLBACK: true,
      NOTIFY: true,
      DRY_RUN: false,
      ENABLE_GROUNDING: false,
    });
    mocks.notifyAll.mockResolvedValue({ ntfy: 'ok', telegram: 'ok' });
    mocks.fetchAllFeeds.mockResolvedValue(feedResults([]));
    mocks.runStructuredStage.mockResolvedValue(llmBriefing(3));
  });

  afterEach(async () => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.resetAllMocks();
    await rm(tmpDir, { recursive: true, force: true });
  });

  function setExisting(b: Briefing | null): void {
    mocks.readBriefing.mockImplementation(async (date: string) =>
      date === TODAY ? b : null,
    );
  }

  const readOutput = () => readFile(outputPath, 'utf-8').catch(() => '');

  it('eksik raporu daha iyisiyle değiştirir, ilk pencereyi korur, bildirim göndermez', async () => {
    setExisting(existingBriefing({ failed: GNEWS_IDS }));
    // İlk pencerede olup son 24 saatin dışında kalan haberler
    mocks.fetchAllFeeds.mockResolvedValue(
      feedResults([], new Date('2026-12-24T07:00:00Z')),
    );
    await runFullPipeline();

    expect(mocks.writeBriefing).toHaveBeenCalledTimes(1);
    const written = mocks.writeBriefing.mock.calls[0]![0] as Briefing;
    expect(written.meta.rss_feeds_ok).toBe(ENABLED.length);
    expect(written.meta.rss_items_used).toBe(ENABLED.length);
    expect(written.window.from).toBe(FIRST_WINDOW_FROM);
    expect(mocks.writeManifest).toHaveBeenCalledTimes(1);
    expect(mocks.notifyAll).not.toHaveBeenCalled();
    expect(await readOutput()).toBe('notify=false\n');
  });

  it('kaynaklar hâlâ yoksa LLM çağırmadan mevcut raporu korur', async () => {
    setExisting(existingBriefing({ failed: GNEWS_IDS }));
    mocks.fetchAllFeeds.mockResolvedValue(feedResults(GNEWS_IDS));
    await runFullPipeline();
    expect(mocks.runStructuredStage).not.toHaveBeenCalled();
    expect(mocks.writeBriefing).not.toHaveBeenCalled();
    expect(mocks.notifyAll).not.toHaveBeenCalled();
  });

  it.each([
    ['daha az haber', llmBriefing(1)],
    ['boş rapor', llmBriefing(0)],
  ])('yeni sonuç %s içeriyorsa mevcut raporu korur', async (_name, llm) => {
    setExisting(existingBriefing({ failed: GNEWS_IDS }));
    mocks.runStructuredStage.mockResolvedValue(llm);
    await runFullPipeline();
    expect(mocks.writeBriefing).not.toHaveBeenCalled();
    expect(mocks.notifyAll).not.toHaveBeenCalled();
  });

  it('LLM erişilemezse AI raporunu rss-fallback ile değiştirmez', async () => {
    setExisting(existingBriefing({ failed: GNEWS_IDS }));
    mocks.runStructuredStage.mockRejectedValue(new Error('503'));
    await runFullPipeline();
    expect(mocks.writeBriefing).not.toHaveBeenCalled();
    expect(mocks.notifyAll).not.toHaveBeenCalled();
  });

  it('yeterli rapor varsa kaynakları bile çekmez', async () => {
    setExisting(existingBriefing({ failed: ['hn_ai'] }));
    await runFullPipeline();
    expect(mocks.fetchAllFeeds).not.toHaveBeenCalled();
    expect(mocks.writeBriefing).not.toHaveBeenCalled();
  });

  it('günün ilk raporu eksik olsa da yayınlanır ve bir kez bildirilir', async () => {
    setExisting(null);
    mocks.fetchAllFeeds.mockResolvedValue(feedResults(GNEWS_IDS));
    await runFullPipeline();
    expect(mocks.writeBriefing).toHaveBeenCalledTimes(1);
    expect(mocks.notifyAll).toHaveBeenCalledTimes(1);
    expect(await readOutput()).toBe('notify=true\n');
  });
});
