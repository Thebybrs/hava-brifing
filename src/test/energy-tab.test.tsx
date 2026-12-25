// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CategorySection } from '@/components/briefing/CategorySection';
import { useBriefing } from '@/hooks/useBriefing';
import { CategoryPage } from '@/pages/CategoryPage';
import type { Briefing, EnergyItem } from '@/types/briefing';

vi.mock('@/hooks/useBriefing', () => ({ useBriefing: vi.fn() }));

const energyItem: EnergyItem = {
  id: '0123456789',
  subcategory: 'refining_margins',
  headline: 'Dizel crack spread yükseldi',
  summary: 'Özet metni.',
  why_it_matters: 'Önem metni.',
  entities: ['Brent'],
  planning_impact: 'Orta distilat ağırlığını etkileyebilir.',
  importance: 4,
  confidence: 'confirmed',
  tags: [],
  sources: [
    { name: 'OilPrice.com', url: 'https://oilprice.com/a', published_at: null, origin: 'rss' },
  ],
};

const oldCategories: Briefing['categories'] = {
  commercial_aviation: [],
  accidents_and_incidents: [],
  piloting_and_ops: [],
  ai_developments: [],
};

function renderTab(categories: Briefing['categories']) {
  vi.mocked(useBriefing).mockReturnValue({
    status: 'success',
    data: { date: '2026-12-25', categories } as Briefing,
    refetch: () => undefined,
  });
  render(
    <MemoryRouter initialEntries={['/c/tupras_energy']}>
      <Routes>
        <Route path="/c/:category" element={<CategoryPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Tüpraş sekmesi', () => {
  afterEach(cleanup);

  it('haberi alt konu etiketi ve planlama etkisiyle gösterir', () => {
    renderTab({ ...oldCategories, tupras_energy: [energyItem] });
    expect(screen.getByText('MARJ & ÜRÜN FİYATI')).toBeTruthy();
    expect(screen.getByText('PLANLAMAYA ETKİSİ')).toBeTruthy();
    expect(screen.getByText('Brent')).toBeTruthy();
  });

  it('sekme eklenmeden önceki raporda "haber yok" demez', () => {
    renderTab(oldCategories);
    expect(screen.getByText('İlk haberler sıradaki brifingle gelecek')).toBeTruthy();
  });

  it('eski raporların sayfasında bölüm hiç görünmez', () => {
    const { container } = render(
      <CategorySection category="tupras_energy" categories={oldCategories} />,
    );
    expect(container.innerHTML).toBe('');
  });
});
