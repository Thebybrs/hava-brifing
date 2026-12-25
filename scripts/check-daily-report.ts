// scripts/check-daily-report.ts — Zamanlanmış her çalışmanın sonunda günlük raporu denetler;
// rapor eksikse veya çalışma başarısızsa o gün için TEK uyarı gönderir.

import { appendFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { logger } from './lib/logger';
import {
  buildAlertPayload,
  decideAlerts,
  parseAlertState,
  serializeAlertState,
} from './lib/report-alert';
import { readManifest } from './lib/manifest';
import { notifyAll } from './notify';

async function main(): Promise<void> {
  const statePath = process.env.ALERT_STATE_FILE?.trim();
  if (!statePath) throw new Error('ALERT_STATE_FILE zorunludur.');

  const repoUrl = process.env.REPO_URL?.trim() || 'https://github.com';
  const urls = {
    runUrl: process.env.RUN_URL?.trim() || repoUrl,
    workflowUrl: `${repoUrl}/actions/workflows/daily-briefing.yml`,
  };

  const manifest = await readManifest();
  const reportDates = new Set(manifest.briefings.map((b) => b.date));
  let alertedDates = parseAlertState(
    await readFile(statePath, 'utf-8').catch(() => null),
  );

  const alerts = decideAlerts({
    now: new Date(),
    outcome: {
      generateResult: process.env.GENERATE_RESULT ?? '',
      deployResult: process.env.DEPLOY_RESULT ?? '',
      briefingChanged: process.env.BRIEFING_CHANGED === 'true',
    },
    alertedDates,
    reportExists: (date) => reportDates.has(date),
  });

  if (alerts.length === 0) {
    logger.info('Gönderilecek rapor uyarısı yok.');
    return;
  }

  for (const alert of alerts) {
    const result = await notifyAll(buildAlertPayload(alert, urls));
    logger.info('Rapor uyarısı sonucu', { ...alert, ...result });

    // Hiçbir kanala ulaşmayan uyarı "gönderildi" sayılmaz; sonraki çalışma yeniden dener.
    if (result.ntfy !== 'ok' && result.telegram !== 'ok') {
      logger.error('Rapor uyarısı hiçbir kanala iletilemedi.', { ...alert });
      process.exitCode = 1;
      continue;
    }

    alertedDates = [...alertedDates, alert.date];
    await mkdir(path.dirname(statePath), { recursive: true });
    await writeFile(statePath, serializeAlertState(alertedDates), 'utf-8');
    if (process.env.GITHUB_OUTPUT) {
      await appendFile(process.env.GITHUB_OUTPUT, 'state_changed=true\n');
    }
  }
}

main().catch((err) => {
  logger.error('check-daily-report beklenmeyen hata:', {
    error: err instanceof Error ? err.message : String(err),
  });
  process.exitCode = 1;
});
