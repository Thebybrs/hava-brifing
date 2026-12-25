// scripts/lib/report-alert.ts — Eksik/başarısız günlük rapor uyarısının karar mantığı (yan etkisiz)

import type { NotifyPayload } from '../notify/message';
import { formatTrtLong, trtDateString } from './window';

/** Üretim penceresi bu TRT saatinde kapanır (daily-briefing.yml ile aynı: 08:00-20:59). */
export const WINDOW_END_HOUR_TRT = 21;

/** Durum dosyasında tutulan en fazla gün sayısı. */
const MAX_STATE_DATES = 30;

export type AlertKind = 'missed' | 'failed' | 'unpublished';

export interface ReportAlert {
  date: string;
  kind: AlertKind;
}

export interface RunOutcome {
  /** `generate` job sonucu (success / failure / cancelled / skipped) */
  generateResult: string;
  /** `deploy` job sonucu */
  deployResult: string;
  /** Bu çalışma depoya yeni bir rapor commit'ledi mi? */
  briefingChanged: boolean;
}

function isFailure(result: string): boolean {
  // Zaman aşımına uğrayan job'lar GitHub'da 'cancelled' olarak görünebilir.
  return result === 'failure' || result === 'cancelled';
}

function trtHour(now: Date): number {
  return Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Istanbul',
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(now),
  );
}

/** Üretim penceresi kapanmış en son TRT günü. */
export function lastClosedReportDate(now: Date): string {
  if (trtHour(now) >= WINDOW_END_HOUR_TRT) return trtDateString(now);
  return trtDateString(new Date(now.getTime() - 24 * 3600 * 1000));
}

/**
 * Gönderilmesi gereken uyarıları belirler. Bir gün için en fazla bir uyarı üretilir;
 * `alertedDates` içindeki günler için tekrar uyarı üretilmez.
 */
export function decideAlerts(input: {
  now: Date;
  outcome: RunOutcome;
  alertedDates: readonly string[];
  reportExists: (date: string) => boolean;
}): ReportAlert[] {
  const { now, outcome, alertedDates, reportExists } = input;
  const today = trtDateString(now);
  const closed = lastClosedReportDate(now);
  const alerts: ReportAlert[] = [];

  if (closed !== today && !reportExists(closed)) {
    alerts.push({ date: closed, kind: 'missed' });
  }

  const generateFailed = isFailure(outcome.generateResult);
  if (!reportExists(today)) {
    if (generateFailed) alerts.push({ date: today, kind: 'failed' });
    else if (closed === today) alerts.push({ date: today, kind: 'missed' });
  } else if (
    isFailure(outcome.deployResult) ||
    (generateFailed && outcome.briefingChanged)
  ) {
    alerts.push({ date: today, kind: 'unpublished' });
  }

  return alerts.filter((a) => !alertedDates.includes(a.date));
}

export function buildAlertPayload(
  alert: ReportAlert,
  urls: { runUrl: string; workflowUrl: string },
): NotifyPayload {
  const day = formatTrtLong(alert.date);
  const common = {
    priority: 4 as const,
    tags: ['warning', 'rotating_light'],
  };

  switch (alert.kind) {
    case 'missed':
      return {
        ...common,
        title: 'Günlük brifing ÇIKMADI',
        body: `${day} için rapor üretilmedi. Gün içindeki zamanlanmış denemelerin hiçbiri rapor oluşturamadı.\n\nÇalışmalar: ${urls.workflowUrl}`,
        url: urls.workflowUrl,
      };
    case 'failed':
      return {
        ...common,
        title: 'Brifing üretimi BAŞARISIZ',
        body: `${day} raporu üretilirken hata oluştu. Gün içinde kalan zamanlanmış deneme varsa tekrar denenecek; bu gün için başka uyarı gönderilmeyecek.\n\nDetaylar ve loglar için: ${urls.runUrl}`,
        url: urls.runUrl,
      };
    case 'unpublished':
      return {
        ...common,
        title: 'Brifing siteye YAYINLANAMADI',
        body: `${day} raporu üretildi ama yayınlama adımı hata verdi; site eski raporu gösteriyor olabilir.\n\nDetaylar ve loglar için: ${urls.runUrl}`,
        url: urls.runUrl,
      };
  }
}

/** Durum dosyası içeriğini okur; eksik veya bozuk içerik boş liste sayılır. */
export function parseAlertState(raw: string | null): string[] {
  if (raw === null) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((d): d is string => typeof d === 'string');
  } catch {
    return [];
  }
}

export function serializeAlertState(dates: readonly string[]): string {
  const unique = [...new Set(dates)].sort().slice(-MAX_STATE_DATES);
  return `${JSON.stringify(unique)}\n`;
}
