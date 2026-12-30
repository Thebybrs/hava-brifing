import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { Briefing } from '@shared/briefing.types';
import { briefingZod, llmBriefingZod } from '@shared/briefing.zod';
import { FEEDS } from '../config/sources';
import { selectWithinBudget } from '../lib/dedupe';
import { createEmptyManifest, upsertManifest } from '../lib/manifest';
import { normalizeItem, type NormalizedItem } from '../lib/normalize';
import { buildCatalog, publishBriefing } from '../lib/resolve-sources';
import { buildRssFallbackBriefing } from '../lib/rss-fallback';

const oldBriefing: Briefing = briefingZod.parse(
  JSON.parse(
    readFileSync(
      new URL('../../public/data/briefings/2026-10-22.json', import.meta.url),
      'utf-8',
    ),
  ),
);

function feed(id: string) {
  return FEEDS.find((f) => f.id === id)!;
}

function passes(feedId: string, title: string): boolean {
  return (
    normalizeItem({ title, link: 'https://example.com/a' }, feed(feedId)) !==
    null
  );
}

function item(
  overrides: Partial<NormalizedItem> & Pick<NormalizedItem, 'group'>,
): NormalizedItem {
  return {
    ref: 'R001',
    feedId: 'refining_gnews',
    feedName: 'Rafinaj Haberleri (GNews)',
    title: 'Refinery margins rise',
    snippet: 'Özet',
    url: 'https://example.com/r1',
    publishedAt: new Date('2026-12-25T06:00:00Z'),
    ...overrides,
  };
}

const energyItem = {
  headline: 'Rafinaj marjları yükseldi',
  summary: 'Özet',
  why_it_matters: 'Önem',
  importance: 3,
  confidence: 'confirmed',
  tags: [],
  source_ids: ['R001'],
  subcategory: 'refining_margins',
  entities: ['Brent'],
  planning_impact: 'Marj varsayımlarını etkileyebilir.',
};

const emptyCategories = {
  commercial_aviation: [],
  accidents_and_incidents: [],
  piloting_and_ops: [],
  ai_developments: [],
};

describe('Tüpraş & enerji kategorisi', () => {
  it('Tüpraş kaynağı hisse/hedef fiyat başlıklarını eler, şirket haberini tutar', () => {
    expect(passes('tupras_gnews', 'Tüpraş (TUPRS) hisse hedef fiyatları 2027')).toBe(false);
    expect(passes('tupras_gnews', "BIST 100'de yabancı payı en çok TÜPRAŞ'ta arttı")).toBe(false);
    expect(passes('tupras_gnews', "Tüpraş'ta dev alım! Bank of America 6 milyon lot topladı")).toBe(false);
    expect(passes('tupras_gnews', 'Tüpraş İzmir Rafinerisi SAF üretimine başladı')).toBe(true);
    expect(passes('tupras_gnews', "Tüpraş'tan yeni pilot tesis yatırımı")).toBe(true);
  });

  it('Enerji Günlüğü yalnızca petrol/rafinaj/regülasyon konularını geçirir', () => {
    expect(passes('enerji_gunlugu', 'Akaryakıt şirketlerine stok tamamlamada ek süre')).toBe(true);
    expect(passes('enerji_gunlugu', 'TEDAŞ’tan 10 ile yeni dağıtım yatırımı')).toBe(false);
  });

  it('bütçe dolduğunda enerji haberleri diğer grupların kotasını yemez, kendi kotasını alır', () => {
    const many = (group: NormalizedItem['group'], feedId: string, n: number) =>
      Array.from({ length: n }, (_, i) =>
        item({ group, feedId, title: `${group} ${i}`, url: `https://example.com/${group}/${i}` }),
      );
    const selected = selectWithinBudget(
      [
        ...many('accidents', 'avherald_gnews', 30),
        ...many('aviation', 'boeing_gnews', 40),
        ...many('piloting', 'boldmethod', 20),
        ...many('ai', 'techcrunch_ai', 30),
        ...many('energy', 'refining_gnews', 40),
      ],
      80,
    );
    const count = (g: string) => selected.filter((i) => i.group === g).length;
    expect(selected).toHaveLength(80);
    expect(count('energy')).toBe(16);
    expect(count('piloting')).toBe(10);
    expect(count('accidents')).toBeGreaterThanOrEqual(10);
  });

  it('aynı Tüpraş duyurusunun kopyaları diğer enerji kaynaklarını dışarıda bırakmaz', () => {
    const many = (group: NormalizedItem['group'], feedId: string, n: number) =>
      Array.from({ length: n }, (_, i) =>
        item({ group, feedId, url: `https://example.com/${feedId}/${i}` }),
      );
    const selected = selectWithinBudget(
      [
        ...many('aviation', 'boeing_gnews', 80),
        ...many('energy', 'tupras_gnews', 10),
        ...many('energy', 'oilprice', 10),
        ...many('energy', 'saf_gnews', 2),
        ...many('energy', 'eia_today', 1),
      ],
      80,
    );
    const feeds = selected.map((i) => i.feedId);
    expect(feeds.filter((f) => f === 'saf_gnews')).toHaveLength(2);
    expect(feeds).toContain('eia_today');
  });

  it('model kategoriyi atlarsa rapor geçerli kalır; doldurursa kaynaklarıyla yayımlanır', () => {
    const root = { headline: 'Manşet', tldr: ['a', 'b', 'c'] };
    const without = llmBriefingZod.parse({ ...root, categories: emptyCategories });
    expect(without.categories.tupras_energy).toEqual([]);

    const withEnergy = llmBriefingZod.parse({
      ...root,
      categories: { ...emptyCategories, tupras_energy: [energyItem] },
    });
    const { categories } = publishBriefing(
      withEnergy,
      buildCatalog([item({ group: 'energy' })], []),
    );
    expect(categories.tupras_energy?.[0]?.sources[0]?.url).toBe('https://example.com/r1');

    const manifest = upsertManifest(createEmptyManifest(), {
      ...oldBriefing,
      categories,
    });
    expect(manifest.briefings[0]?.counts.tupras_energy).toBe(1);
  });

  it('kategori eklenmeden önceki raporun arşiv kaydına sıfır sayacı uydurmaz', () => {
    const manifest = upsertManifest(createEmptyManifest(), oldBriefing);
    expect(manifest.briefings[0]?.counts).not.toHaveProperty('tupras_energy');
  });

  it('yapay zeka yoksa yedek derleme enerji haberlerini de içerir', () => {
    const result = buildRssFallbackBriefing(
      [item({ group: 'energy', title: 'Tüpraş yeni yatırım açıkladı' })],
      '26 Aralık 2026',
    );
    expect(result.categories.tupras_energy[0]?.subcategory).toBe('tupras');
  });
});
