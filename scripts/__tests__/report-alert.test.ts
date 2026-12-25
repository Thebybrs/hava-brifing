import { describe, expect, it } from 'vitest';
import {
  buildAlertPayload,
  decideAlerts,
  lastClosedReportDate,
  parseAlertState,
  serializeAlertState,
  type RunOutcome,
} from '../lib/report-alert';

const OK: RunOutcome = {
  generateResult: 'success',
  deployResult: 'skipped',
  briefingChanged: false,
};
const FAILED: RunOutcome = { ...OK, generateResult: 'failure' };

function decide(
  now: string,
  reports: string[],
  outcome: RunOutcome = OK,
  alertedDates: string[] = [],
) {
  return decideAlerts({
    now: new Date(now),
    outcome,
    alertedDates,
    reportExists: (d) => reports.includes(d),
  });
}

describe('report-alert.ts — eksik/başarısız rapor uyarısı', () => {
  it('pencere TRT 21:00 anında kapanır', () => {
    expect(lastClosedReportDate(new Date('2026-12-03T17:59:59Z'))).toBe('2026-12-02');
    expect(lastClosedReportDate(new Date('2026-12-03T18:00:00Z'))).toBe('2026-12-03');
    expect(lastClosedReportDate(new Date('2026-12-03T21:00:00Z'))).toBe('2026-12-03');
  });

  it('3 Aralık 2026: gerçek çalışma saatleri yeniden oynatıldığında tek uyarı çıkar', () => {
    const runs = [
      '2026-12-03T00:23:49Z',
      '2026-12-03T04:12:58Z',
      '2026-12-03T04:49:54Z',
      '2026-12-03T19:38:44Z',
      '2026-12-03T20:12:36Z',
      '2026-12-03T20:34:53Z',
      '2026-12-03T21:36:20Z',
      '2026-12-04T01:03:35Z',
      '2026-12-04T05:29:56Z',
    ];
    const alerted: string[] = [];
    const sent: string[] = [];
    for (const run of runs) {
      for (const a of decide(run, ['2026-12-02', '2026-12-04'], OK, alerted)) {
        alerted.push(a.date);
        sent.push(`${run} ${a.date} ${a.kind}`);
      }
    }
    expect(sent).toEqual(['2026-12-03T19:38:44Z 2026-12-03 missed']);
  });

  it('gündüz rapor henüz yokken başarılı/atlanan çalışma uyarı üretmez', () => {
    expect(decide('2026-12-03T06:00:00Z', ['2026-12-02'])).toEqual([]);
  });

  it.each(['failure', 'cancelled'])('üretim %s olursa bugünün uyarısı çıkar', (generateResult) => {
    expect(
      decide('2026-12-03T06:00:00Z', ['2026-12-02'], { ...OK, generateResult }),
    ).toEqual([{ date: '2026-12-03', kind: 'failed' }]);
  });

  it('aynı gün ikinci hata ve ardından eksik gün yeniden uyarmaz', () => {
    const alerted = ['2026-12-03'];
    expect(decide('2026-12-03T09:00:00Z', ['2026-12-02'], FAILED, alerted)).toEqual([]);
    expect(decide('2026-12-03T19:00:00Z', ['2026-12-02'], OK, alerted)).toEqual([]);
    expect(decide('2026-12-04T05:30:00Z', ['2026-12-02'], OK, alerted)).toEqual([]);
  });

  it('rapor zaten yayındayken sonraki çalışmanın hatası uyarı üretmez', () => {
    expect(decide('2026-12-03T12:00:00Z', ['2026-12-02', '2026-12-03'], FAILED)).toEqual([]);
  });

  it('rapor commit edildi ama yayınlanamadıysa unpublished uyarısı çıkar', () => {
    const reports = ['2026-12-02', '2026-12-03'];
    const expected = [{ date: '2026-12-03', kind: 'unpublished' }];
    expect(
      decide('2026-12-03T06:00:00Z', reports, { ...OK, deployResult: 'failure', briefingChanged: true }),
    ).toEqual(expected);
    expect(
      decide('2026-12-03T06:00:00Z', reports, { ...FAILED, briefingChanged: true }),
    ).toEqual(expected);
  });

  it('dün eksik, bugün başarısızsa her gün için birer uyarı üretir', () => {
    expect(decide('2026-12-04T06:00:00Z', [], FAILED)).toEqual([
      { date: '2026-12-03', kind: 'missed' },
      { date: '2026-12-04', kind: 'failed' },
    ]);
  });

  it('uyarı metni günü ve doğru bağlantıyı içerir', () => {
    const urls = { runUrl: 'https://x/run', workflowUrl: 'https://x/wf' };
    const missed = buildAlertPayload({ date: '2026-12-03', kind: 'missed' }, urls);
    expect(missed.body).toContain('3 Aralık 2026');
    expect(missed.url).toBe('https://x/wf');
    expect(buildAlertPayload({ date: '2026-12-03', kind: 'failed' }, urls).url).toBe('https://x/run');
  });

  it('durum dosyası bozuksa boş sayılır, yazarken tekilleştirilir', () => {
    expect(parseAlertState(null)).toEqual([]);
    expect(parseAlertState('{bozuk')).toEqual([]);
    expect(parseAlertState(serializeAlertState(['2026-12-04', '2026-12-03', '2026-12-04']))).toEqual([
      '2026-12-03',
      '2026-12-04',
    ]);
  });
});
