/**
 * Mood representation — emojis only (no illustrations / icon art).
 */

import type { SentimentLabel } from '../../services/ai/sentimentAnalyzer.ts';

export const MOOD_EMOJIS = {
  positive: '😊',
  neutral: '😐',
  negative: '😔',
} as const satisfies Record<Exclude<SentimentLabel, null>, string>;

export function moodEmoji(mood: SentimentLabel | null | undefined): string {
  if (mood === 'positive') {
    return MOOD_EMOJIS.positive;
  }
  if (mood === 'negative') {
    return MOOD_EMOJIS.negative;
  }
  return MOOD_EMOJIS.neutral;
}
