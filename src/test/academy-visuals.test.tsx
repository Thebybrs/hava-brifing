// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DailyKnowledgeCard } from '@/components/academy/DailyKnowledgeCard';
import { AIRCRAFT_IMAGES } from '@/data/aircraft-images';
import { CADET_KNOWLEDGE_CARDS } from '@/data/cadet-knowledge';

let todayIndex = 0;
vi.mock('@/lib/cadet', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/cadet')>()),
  getTodayKnowledgeCardIndex: () => todayIndex,
}));

const indexOf = (id: string) => CADET_KNOWLEDGE_CARDS.findIndex((c) => c.id === id);

describe('Pilot Akademi soruları', () => {
  afterEach(cleanup);

  it('her kartın takip sorusu ve https kaynağı var, kimlikler benzersiz', () => {
    for (const card of CADET_KNOWLEDGE_CARDS) {
      expect(card.followUp.question.trim(), card.id).toMatch(/\?$/);
      expect(card.followUp.answer.length, card.id).toBeGreaterThan(40);
      expect(new URL(card.source.url).protocol, card.id).toBe('https:');
    }
    expect(new Set(CADET_KNOWLEDGE_CARDS.map((c) => c.id)).size).toBe(CADET_KNOWLEDGE_CARDS.length);
  });

  it('takip sorusu ana cevaptan sonra gelir, kart değişince cevaplar kapanır', () => {
    todayIndex = indexOf('qa_lift');
    const { followUp } = CADET_KNOWLEDGE_CARDS[todayIndex]!;
    render(<DailyKnowledgeCard />);
    expect(screen.queryByText(followUp.question)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Cevabı Gör' }));
    expect(screen.queryByText(followUp.answer)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Bu Cevabı Gör' }));
    expect(screen.getByText(followUp.answer)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Sonraki Bilgi' }));
    fireEvent.click(screen.getByRole('button', { name: 'Önceki Bilgi' }));
    expect(screen.queryByText(followUp.question)).toBeNull();
  });
});

describe('Pilot Akademi görselleri', () => {
  afterEach(cleanup);

  beforeEach(() => {
    todayIndex = 0;
  });

  it('her uçak kartının bir çizimi var', () => {
    const aircraft = CADET_KNOWLEDGE_CARDS.filter((c) => c.aircraftSpec);
    expect(aircraft.map((c) => c.id).sort()).toEqual(Object.keys(AIRCRAFT_IMAGES).sort());
  });

  it('uçak çizimini temsili olarak etiketler', () => {
    todayIndex = indexOf('spec_a350_900');
    render(<DailyKnowledgeCard />);
    expect(screen.getByRole('img', { name: /A350-900.*temsili/ })).toBeTruthy();
    expect(screen.getByText('Temsili çizim')).toBeTruthy();
  });

  it('soru kartında şemayı cevap açılmadan göstermez', () => {
    todayIndex = indexOf('qa_swept_wing');
    render(<DailyKnowledgeCard />);
    expect(screen.queryByRole('img')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Cevabı Gör' }));
    expect(screen.getByRole('img', { name: /Ok açılı kanada/ })).toBeTruthy();
  });
});
