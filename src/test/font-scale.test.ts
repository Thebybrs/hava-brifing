// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import {
  applyFontScale,
  getUserSettings,
  saveUserSettings,
} from '@/lib/storage';

describe('yazı ölçeği', () => {
  afterEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.fontScale;
  });

  it('kaydedilen "Büyük" seçimini yeniden açılışta uygular', () => {
    saveUserSettings({ fontScale: 'large' });
    applyFontScale(getUserSettings().fontScale);
    expect(document.documentElement.dataset.fontScale).toBe('large');
  });

  it('kayıt yoksa standart ölçeği kullanır', () => {
    applyFontScale(getUserSettings().fontScale);
    expect(document.documentElement.dataset.fontScale).toBe('normal');
  });
});
