// src/hooks/useMetar.ts — Canlı METAR verisi çekme, önbellekleme ve otomatik yenileme kancası

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  extractMetarLine,
  parseMetar,
  readCachedMetar,
  writeCachedMetar,
} from '@/lib/metar';
import type { MetarData } from '@/types/metar';

const DEFAULT_REFRESH_INTERVAL_MS = 5 * 60 * 1000; // 5 dakika

export interface UseMetarOptions {
  icao?: string;
  refreshIntervalMs?: number;
}

export interface UseMetarReturn {
  data: MetarData | null;
  raw: string | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  isCached: boolean;
  refetch: () => Promise<void>;
}

export function useMetar({
  icao = 'LTFM',
  refreshIntervalMs = DEFAULT_REFRESH_INTERVAL_MS,
}: UseMetarOptions = {}): UseMetarReturn {
  const [data, setData] = useState<MetarData | null>(null);
  const [raw, setRaw] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isCached, setIsCached] = useState<boolean>(false);

  const isMountedRef = useRef<boolean>(true);

  // 1. Önbellekten okuma (Mount esnasında)
  useEffect(() => {
    isMountedRef.current = true;
    const cached = readCachedMetar(icao);
    setData(cached?.metar ?? null);
    setRaw(cached?.metar.raw ?? null);
    setLastUpdated(cached ? new Date(cached.fetchedAt) : null);
    setIsCached(cached !== null);

    return () => {
      isMountedRef.current = false;
    };
  }, [icao]);

  // 2. Canlı veriyi çek
  const fetchMetarData = useCallback(async () => {
    if (!navigator.onLine) {
      setIsCached(true);
      setError('İnternet bağlantısı yok, METAR verisi alınamadı.');
      return;
    }

    setIsLoading(true);
    setError(null);

    const endpoints = [
      `https://metar.vatsim.net/${icao}`,
      `https://aviationweather.gov/api/data/metar?ids=${icao}&format=raw`,
    ];

    let fetchedRaw: string | null = null;
    let fetchError: Error | null = null;

    for (const endpoint of endpoints) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 6000);

        const res = await fetch(endpoint, {
          cache: 'no-cache',
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          fetchedRaw = extractMetarLine(await res.text(), icao);
          if (fetchedRaw) break;
        }
      } catch (err) {
        fetchError = err as Error;
      }
    }

    if (!isMountedRef.current) return;

    if (fetchedRaw) {
      try {
        const now = new Date();
        const parsedObj = parseMetar(fetchedRaw, icao, now);
        setData(parsedObj);
        setRaw(fetchedRaw);
        setLastUpdated(now);
        setIsCached(false);
        setError(null);

        // Önbelleğe kaydet
        writeCachedMetar(icao, fetchedRaw, now.getTime());
      } catch (err) {
        setError('METAR verisi çözümlenemedi.');
      }
    } else {
      // Ekrandaki rapor (varsa) artık canlı değil
      setIsCached(true);
      setError(
        fetchError?.name === 'AbortError'
          ? 'Bağlantı zaman aşımına uğradı, METAR verisi alınamadı.'
          : 'METAR verisi alınamadı.',
      );
    }

    setIsLoading(false);
  }, [icao]);

  // 3. İlk yükleme & periyodik yenileme
  useEffect(() => {
    fetchMetarData();

    const interval = setInterval(() => {
      fetchMetarData();
    }, refreshIntervalMs);

    const handleOnline = () => {
      fetchMetarData();
    };

    window.addEventListener('online', handleOnline);

    return () => {
      clearInterval(interval);
      window.removeEventListener('online', handleOnline);
    };
  }, [fetchMetarData, refreshIntervalMs]);

  return {
    data,
    raw,
    isLoading,
    error,
    lastUpdated,
    isCached: isCached && data !== null,
    refetch: fetchMetarData,
  };
}
