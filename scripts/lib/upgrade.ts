// scripts/lib/upgrade.ts — Aynı gün içinde eksik kaynakla üretilmiş raporu yenileme kararları

import { appendFile } from 'node:fs/promises';
import type { Briefing } from '@shared/briefing.types';
import { PIPELINE_LIMITS } from '../config/limits';

export const RSS_FALLBACK_MODEL = 'rss-fallback';

export type ExistingBriefingAction =
  | 'keep' // rapor yeterli, üretim atlanır
  | 'upgrade-model' // rss-fallback: AI raporuna yükselt
  | 'upgrade-sources'; // AI raporu var ama kaynakların önemli kısmı eksik

/** Kaynakların en az INCOMPLETE_FAILED_RATIO kadarı alınamadıysa rapor eksiktir. */
export function isIncompleteBriefing(b: Briefing): boolean {
  const failed = b.meta.rss_feeds_failed.length;
  const total = b.meta.rss_feeds_ok + failed;
  return total > 0 && failed / total >= PIPELINE_LIMITS.INCOMPLETE_FAILED_RATIO;
}

/**
 * Eksik AI raporu yalnızca kendi gününde yenilenir: geçmiş bir tarih için
 * RSS akışları artık o günün haberlerini vermez.
 */
export function decideExistingBriefing(
  existing: Briefing,
  todayTrt: string,
): ExistingBriefingAction {
  if (existing.model === RSS_FALLBACK_MODEL) return 'upgrade-model';
  if (existing.date === todayTrt && isIncompleteBriefing(existing)) {
    return 'upgrade-sources';
  }
  return 'keep';
}

/** LLM çağrısından önce: yeni toplama mevcut rapordan daha mı kapsamlı? */
export function hasBetterCoverage(
  existing: Briefing,
  next: { feedsOk: number; itemsUsed: number },
): boolean {
  return (
    next.feedsOk > existing.meta.rss_feeds_ok &&
    next.itemsUsed >= existing.meta.rss_items_used
  );
}

export function countPublishedItems(b: Pick<Briefing, 'categories'>): number {
  return Object.values(b.categories).reduce((sum, list) => sum + list.length, 0);
}

/** Yazmadan önce: yeni rapor mevcut AI raporunun yerine geçebilir mi? */
export function isBetterBriefing(existing: Briefing, next: Briefing): boolean {
  return (
    next.model !== RSS_FALLBACK_MODEL &&
    hasBetterCoverage(existing, {
      feedsOk: next.meta.rss_feeds_ok,
      itemsUsed: next.meta.rss_items_used,
    }) &&
    countPublishedItems(next) >= countPublishedItems(existing)
  );
}

/** Workflow'un bildirim adımına bu çalışmada bildirim gönderilip gönderilmeyeceğini iletir. */
export async function writeNotifyOutput(shouldNotify: boolean): Promise<void> {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (!outputPath) return;
  await appendFile(outputPath, `notify=${shouldNotify}\n`, 'utf-8');
}
