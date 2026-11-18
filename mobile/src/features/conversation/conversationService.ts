/**
 * Conversation orchestration: placeholder replies, journal transcript formatting,
 * and exercise recommendation mapping. AI model calls stay behind IConversationResponder.
 */

import type { SupportedLanguage } from '../../localization/types.ts';
import {
  CONVERSATION_JOURNAL_SENTINEL,
  EXERCISE_ROUTE_SECTION,
  type ConversationMessage,
  type ExerciseRecommendation,
  type WellnessExerciseId,
} from './conversationTypes.ts';

export function toExerciseRecommendation(
  exerciseId: WellnessExerciseId | null,
): ExerciseRecommendation | null {
  if (!exerciseId) {
    return null;
  }
  return {
    id: exerciseId,
    section: EXERCISE_ROUTE_SECTION[exerciseId],
  };
}

export function formatConversationJournalContent(params: {
  readonly messages: readonly ConversationMessage[];
  readonly userLabel: string;
  readonly assistantLabel: string;
}): string {
  const lines = [CONVERSATION_JOURNAL_SENTINEL, ''];
  for (const message of params.messages) {
    if (message.status !== 'ready' || message.content.trim().length === 0) {
      continue;
    }
    const speaker = message.role === 'user' ? params.userLabel : params.assistantLabel;
    lines.push(`${speaker}: ${message.content.trim()}`);
    lines.push('');
  }
  return lines.join('\n').trim();
}

export function isConversationJournalEntry(params: {
  readonly title?: string;
  readonly content: string;
}): boolean {
  return (
    params.content.startsWith(CONVERSATION_JOURNAL_SENTINEL) ||
    (params.title ?? '').includes('Check-in') ||
    (params.title ?? '').includes('Iganira') ||
    (params.title ?? '').includes('Échange')
  );
}

export function localizedVoiceCaptureDraft(language: SupportedLanguage): string {
  if (language === 'rw') {
    return '(Ijwi ryafashwe — ivugurura ry’amajwi rizagaragara hano.)';
  }
  if (language === 'fr') {
    return '(Voix capturée — la transcription apparaîtra ici.)';
  }
  return '(Voice captured — transcription will appear here.)';
}
