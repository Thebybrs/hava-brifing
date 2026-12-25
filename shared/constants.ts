export { SCHEMA_VERSION, CATEGORY_KEYS } from './briefing.types';

export const DEFAULT_LIMITS = {
  commercial: 8,
  accidents: 10,
  piloting: 8,
  ai: 8,
  energy: 8,
} as const;
