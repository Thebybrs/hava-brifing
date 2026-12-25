// @vitest-environment jsdom
// src/test/metar-unavailable.test.tsx — Servisler başarısızken uydurma METAR gösterilmediğini doğrular

import './setup';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MetarBadge } from '@/components/layout/MetarBadge';
import { MetarWidget } from '@/components/metar/MetarWidget';
import { AIRFIELD_PRESETS, fetchLiveMetar, parseMetar, readCachedMetar } from '@/lib/metar';

const NOW = new Date('2026-12-25T22:55:00Z');
const RAW_LTFM = 'LTFM 251920Z 02014KT 9999 SCT009 BKN022 08/06 Q1017 NOSIG';
const RAW_LTBJ = 'LTBJ 252220Z VRB02KT 8000 SCT025 BKN090 10/09 Q1013 NOSIG';
/** Herhangi bir meydan için METAR başlığı: "LTFM 251920Z" */
const ANY_METAR = /[A-Z]{4} \d{6}Z/;

const respond = (text: string, ok = true) => ({ ok, text: async () => text }) as Response;
const mockFetch = (impl: (url: string) => Promise<Response>) => {
  const fn = vi.fn((input: RequestInfo | URL) => impl(String(input)));
  vi.stubGlobal('fetch', fn);
  return fn;
};
const cache = (station: string, raw: string, fetchedAt: unknown) =>
  localStorage.setItem(`efb_metar_${station}`, JSON.stringify({ raw, fetchedAt }));

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
  mockFetch(() => Promise.reject(new Error('ağ yok')));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('fetchLiveMetar: servisler başarısız', () => {
  it.each(Object.keys(AIRFIELD_PRESETS))('%s için önbellek yoksa null döner', async (code) => {
    expect(await fetchLiveMetar(code)).toBeNull();
  });

  it('HTTP hatası, boş yanıt ve başka meydanın raporu veri sayılmaz', async () => {
    for (const response of [respond('hata', false), respond(''), respond(RAW_LTFM)]) {
      mockFetch(async () => response);
      expect(await fetchLiveMetar('LTBJ')).toBeNull();
    }
    expect(localStorage.getItem('efb_metar_LTBJ')).toBeNull();
  });

  it('önbellekteki raporu gerçek gözlem ve çekilme zamanıyla döndürür', async () => {
    const fetchedAt = Date.parse('2026-12-25T19:30:00Z');
    cache('LTFM', RAW_LTFM, fetchedAt);

    const result = await fetchLiveMetar('LTFM');
    expect(result?.source).toBe('cache');
    expect(result?.fetchedAt).toBe(fetchedAt);
    expect(result?.metar.observedAtUtc).toBe('2026-12-25T19:20:00.000Z');
  });

  it('bozuk, zamansız veya yanlış meydana ait önbellek kaydını kullanmaz', () => {
    localStorage.setItem('efb_metar_LTFM', '{bozuk');
    expect(readCachedMetar('LTFM')).toBeNull();
    cache('LTFM', RAW_LTFM, undefined);
    expect(readCachedMetar('LTFM')).toBeNull();
    cache('LTBJ', RAW_LTFM, NOW.getTime());
    expect(readCachedMetar('LTBJ')).toBeNull();
  });
});

describe('Gözlem tarihi', () => {
  it('ay ve yıl değişiminde bir önceki aya ait raporu geleceğe taşımaz', () => {
    const observed = (raw: string, ref: string) =>
      parseMetar(raw, 'LTFM', new Date(ref)).observedAtUtc;

    expect(observed('LTFM 312350Z 02014KT', '2027-01-01T00:05:00Z')).toBe('2026-12-31T23:50:00.000Z');
    expect(observed('LTFM 312350Z 02014KT', '2026-11-01T00:05:00Z')).toBe('2026-10-31T23:50:00.000Z');
  });

  it('zamanı olmayan rapora şimdiki zamanı yazmaz', () => {
    expect(parseMetar('LTFM 02014KT 9999', 'LTFM').observedAtUtc).toBeNull();
  });
});

describe('MetarWidget', () => {
  it('servisler ve önbellek yokken hiçbir meydanda METAR göstermez, uyarı gösterir', async () => {
    const { container } = render(<MetarWidget />);
    expect(container.textContent).not.toMatch(ANY_METAR);

    for (const [code, { name }] of Object.entries(AIRFIELD_PRESETS)) {
      fireEvent.click(screen.getByRole('button', { name: code }));
      await screen.findByText('METAR verisi alınamadı');
      expect(screen.getByRole('status').textContent).toContain(name);
      expect(container.textContent).not.toMatch(ANY_METAR);
      expect(container.textContent).not.toMatch(/Canlı|hPa/);
    }
  });

  it('önbellekteki raporu gözlem yaşıyla ve canlı olmadığını belirterek gösterir', async () => {
    cache('LTFM', RAW_LTFM, Date.parse('2026-12-25T19:30:00Z'));
    const { container } = render(<MetarWidget />);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'METAR Yenile' })).toHaveProperty('disabled', false),
    );

    const status = screen.getByRole('status').textContent;
    expect(status).toContain('canlı değil');
    expect(status).toContain('19:20Z (4 saat önce)');
    expect(container.textContent).toContain(RAW_LTFM);
    expect(container.textContent).not.toContain('Canlı Kokpit');
  });

  it('canlı veri gelince "Canlı" başlığını ve gözlem yaşını gösterir', async () => {
    mockFetch(async () => respond(RAW_LTFM));
    const { container } = render(<MetarWidget />);
    await screen.findByText('Canlı Kokpit METAR Çözücü');
    expect(container.textContent).toContain('Gözlem: 19:20Z (4 saat önce)');
  });

  it('meydan değiştikten sonra gelen eski yanıtı yeni meydanın altında göstermez', async () => {
    let resolveLtfm!: (r: Response) => void;
    mockFetch((url) =>
      url.includes('LTFM')
        ? new Promise((resolve) => (resolveLtfm = resolve))
        : Promise.resolve(respond(RAW_LTBJ)),
    );
    const { container } = render(<MetarWidget />);
    fireEvent.click(screen.getByRole('button', { name: 'LTBJ' }));
    await screen.findByText(RAW_LTBJ);

    await act(async () => resolveLtfm(respond(RAW_LTFM)));
    expect(container.textContent).toContain(RAW_LTBJ);
    expect(container.textContent).not.toContain(RAW_LTFM);
  });
});

describe('MetarBadge', () => {
  it('veri yoksa "VERİ YOK" yazar', async () => {
    const { container } = render(<MetarBadge icao="LTFM" />);
    await screen.findByText('VERİ YOK');
    expect(container.textContent).not.toMatch(ANY_METAR);
  });

  it('çevrimdışıyken ve önbellek yokken yükleniyor yazısında kalmaz', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    render(<MetarBadge icao="LTFM" />);
    fireEvent.click(await screen.findByRole('button', { name: /LTFM/ }));
    expect(screen.getByRole('dialog').textContent).toContain('İnternet bağlantısı yok');
    expect(screen.getByRole('dialog').textContent).not.toContain('Önbellek');
  });

  it('önbellekteki raporun gözlem yaşını gösterir', async () => {
    cache('LTFM', RAW_LTFM, Date.parse('2026-12-25T19:30:00Z'));
    render(<MetarBadge icao="LTFM" />);
    fireEvent.click(await screen.findByRole('button', { name: /LTFM/ }));
    expect(screen.getByRole('dialog').textContent).toContain('canlı değil — Gözlem: 4 saat önce');
  });

  it('başarılı yanıttan sonra hemen yeniden istek atmaz', async () => {
    const fetchMock = mockFetch(async () => respond(RAW_LTFM));
    render(<MetarBadge icao="LTFM" />);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
