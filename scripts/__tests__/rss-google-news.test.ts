import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FeedSource } from '../config/sources';
import { fetchAllFeeds } from '../lib/rss';

const XML = `<?xml version="1.0"?><rss version="2.0"><channel><title>t</title>
<item><title>Haber</title><link>https://example.com/a</link></item></channel></rss>`;

function feed(id: string, url: string, fallbackUrl?: string): FeedSource {
  return {
    id,
    name: id,
    url,
    fallbackUrl,
    group: 'aviation',
    priority: 1,
    maxItems: 10,
    enabled: true,
  };
}

const gnews = (id: string, fallbackUrl?: string) =>
  feed(id, `https://news.google.com/rss/search?q=${id}`, fallbackUrl);

const OPTS = { timeoutMs: 1000, gapMs: 0, retryDelaysMs: [0, 0] };

function stubFetch(handler: (url: string) => number | Promise<number>) {
  const fetchMock = vi.fn(async (url: string) => {
    const status = await handler(url);
    return new Response(status === 200 ? XML : 'hata', { status });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe('fetchAllFeeds — Google News', () => {
  it('istekleri sırayla gönderir ve sonuç sırasını korur', async () => {
    let active = 0;
    let maxActive = 0;
    stubFetch(async () => {
      active += 1;
      maxActive = Math.max(maxActive, active);
      await new Promise((r) => setTimeout(r, 5));
      active -= 1;
      return 200;
    });
    const res = await fetchAllFeeds([gnews('a'), gnews('b'), gnews('c')], OPTS);
    expect(maxActive).toBe(1);
    expect(res.map((r) => r.feed.id)).toEqual(['a', 'b', 'c']);
    expect(res.every((r) => !r.error && r.items.length === 1)).toBe(true);
  });

  it('geçici 503 sonrası yalnızca başarısız kaynağı yeniden dener', async () => {
    let bCalls = 0;
    const fetchMock = stubFetch((url) => {
      if (!url.endsWith('q=b')) return 200;
      bCalls += 1;
      return bCalls < 3 ? 503 : 200;
    });
    const res = await fetchAllFeeds([gnews('a'), gnews('b')], OPTS);
    expect(res.every((r) => !r.error)).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('kalıcı 4xx hatasını yeniden denemez, süre bütçesi dolunca durur', async () => {
    const notFound = stubFetch(() => 404);
    expect((await fetchAllFeeds([gnews('a')], OPTS))[0]?.error).toContain('404');
    expect(notFound).toHaveBeenCalledTimes(1);

    const unavailable = stubFetch(() => 503);
    await fetchAllFeeds([gnews('a')], {
      ...OPTS,
      retryDelaysMs: [50],
      budgetMs: 10,
    });
    expect(unavailable).toHaveBeenCalledTimes(1);
  });

  it('Google News düşerse yayıncının RSS adresini kullanır; yedeği olmayan hatalı kalır', async () => {
    stubFetch((url) => (url.includes('news.google.com') ? 503 : 200));
    const res = await fetchAllFeeds(
      [gnews('a', 'https://yayinci.example/rss'), gnews('b')],
      OPTS,
    );
    expect(res[0]).toMatchObject({ feed: { id: 'a' } });
    expect(res[0]?.error).toBeUndefined();
    expect(res[0]?.items).toHaveLength(1);
    expect(res[1]?.error).toContain('503');
  });
});
