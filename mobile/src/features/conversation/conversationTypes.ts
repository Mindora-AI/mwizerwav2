/**
 * Conversation / check-in contracts.
 *
 * Designed so a real on-device or remote AI responder can replace the placeholder
 * without changing the UI, journal persistence, or navigation.
 */

import type { SupportedLanguage } from '../../localization/types.ts';
import type { SentimentLabel } from '../../services/ai/sentimentAnalyzer.ts';

export const CONVERSATION_JOURNAL_SENTINEL = '[Mwizerwa Check-in]';

export type WellnessExerciseId = 'breathing' | 'grounding' | 'quotes';

export type ConversationMessageSource = 'typed' | 'voice';

export type ConversationMessageStatus = 'sending' | 'ready' | 'error';

export interface ExerciseRecommendation {
  readonly id: WellnessExerciseId;
  readonly section: 'breathing' | 'grounding' | 'phrases';
}

export interface ConversationMessage {
  readonly id: string;
  readonly role: 'user' | 'assistant';
  readonly content: string;
  readonly createdAt: string;
  readonly status: ConversationMessageStatus;
  readonly source: ConversationMessageSource;
  readonly recommendation: ExerciseRecommendation | null;
  readonly sentimentPlaceholder: SentimentLabel | null;
  readonly isPlaceholderReply: boolean;
}

export interface ConversationReply {
  readonly replyText: string;
  readonly recommendedExercise: WellnessExerciseId | null;
  readonly sentimentPlaceholder: SentimentLabel;
  readonly isPlaceholder: boolean;
  readonly modelVersion: string;
}

export interface ConversationRespondInput {
  readonly message: string;
  readonly language: SupportedLanguage;
  readonly sessionId: string;
  readonly history?: readonly ConversationMessage[];
}

export interface IConversationResponder {
  respond(input: ConversationRespondInput): Promise<ConversationReply>;
}

export const EXERCISE_ROUTE_SECTION: Record<WellnessExerciseId, ExerciseRecommendation['section']> =
  {
    breathing: 'breathing',
    grounding: 'grounding',
    quotes: 'phrases',
  };

export function createConversationId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${randomPart}`;
}
