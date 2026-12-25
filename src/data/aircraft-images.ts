// src/data/aircraft-images.ts — Uçak kartlarının temsili çizimleri (kart kimliği -> görsel)

import a321neo from '@/assets/aircraft/a321neo.webp';
import a350 from '@/assets/aircraft/a350-900.webp';
import b737max8 from '@/assets/aircraft/b737-max8.webp';
import b777 from '@/assets/aircraft/b777-300er.webp';
import b787 from '@/assets/aircraft/b787-9.webp';

export const AIRCRAFT_IMAGES: Readonly<Record<string, string>> = {
  spec_a350_900: a350,
  spec_b787_9: b787,
  spec_a321neo: a321neo,
  spec_b737_max8: b737max8,
  spec_b777_300er: b777,
};
