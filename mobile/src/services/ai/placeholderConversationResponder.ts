/**
 * Placeholder conversation responder.
 *
 * Returns short, supportive, non-clinical replies and optional wellness-exercise
 * recommendations. Swap this class for the real AI adapter by implementing
 * `IConversationResponder` — the chat UI and journal persistence stay unchanged.
 */

import type {
  ConversationReply,
  ConversationRespondInput,
  IConversationResponder,
  WellnessExerciseId,
} from '../../features/conversation/conversationTypes.ts';
import type { SupportedLanguage } from '../../localization/types.ts';
import {
  DeterministicMockSentimentAnalyzer,
  type SentimentLabel,
} from './sentimentAnalyzer.ts';

const EXERCISE_KEYWORDS: Record<WellnessExerciseId, readonly string[]> = {
  grounding: [
    'ground',
    'grounding',
    'anxious',
    'anxiety',
    'panic',
    'overwhelm',
    'overwhelmed',
    '5-4-3-2-1',
    '54321',
    'ubwoba',
    'guhangayika',
    'hangayitse',
    'anxi',
    'submerg',
    'peur',
    'inquiet',
    'stressed',
    'stress',
    'afraid',
    'worried',
  ],
  breathing: [
    'breath',
    'breathe',
    'breathing',
    'inhale',
    'exhale',
    'umwuka',
    'guhumeka',
    'humeka',
    'respir',
    'inspire',
    'expire',
    'souffle',
    '4-4-6',
    '446',
    'chest',
    'tight',
  ],
  quotes: [
    'quote',
    'quotes',
    'hope',
    'hopeful',
    'inspiration',
    'icyizere',
    'espoir',
    'humure',
    'encourage',
    'lonely',
    'irungu',
    'seul',
  ],
};

const REPLIES: Record<
  SupportedLanguage,
  Record<WellnessExerciseId | 'default', readonly string[]>
> = {
  en: {
    default: [
      'Thank you for sharing that. You do not have to hold it all at once. What feels most present for you right now?',
      'I hear you. Naming how the day feels is already a steady step. Stay with whatever is true, without rushing to fix it.',
    ],
    breathing: [
      'When the body feels tight, a slower breath can open a little space. Would you like to try a short 4-4-6 breathing exercise?',
    ],
    grounding: [
      'If thoughts are racing, coming back to the senses can help you feel here again. A 5-4-3-2-1 grounding exercise is ready if you want it.',
    ],
    quotes: [
      'It is okay to look for a gentle word when the day feels heavy. A short reflection is here if you would like one.',
    ],
  },
  rw: {
    default: [
      'Urakoze kubisangiza. Ntugomba kubikikiza byose icyarimwe. Ni iki wumva cyane ubu?',
      'Ndumva ibyo uvuga. Kugaragaza uko umunsi ugenda ni intambwe y’amahoro. Fata umwanya, nta kwihutira.',
    ],
    breathing: [
      'Iyo umubiri uhumanye, guhumeka gahoro bishobora kuguha umwanya. Urifuza kugerageza umwitozo wo guhumeka 4-4-6?',
    ],
    grounding: [
      'Niba ibitekerezo byihuta, kugaruka ku byo ubona n’uko wumva bishobora kuguhumura. Umwitozo 5-4-3-2-1 urahari niba ubishaka.',
    ],
    quotes: [
      'Birakwemerera gushaka ijambo ry’ihumure iyo umunsi urakomeye. Hari inigisho ngufi niba uyikeneye.',
    ],
  },
  fr: {
    default: [
      'Merci d’avoir partagé cela. Vous n’avez pas à tout porter d’un seul coup. Qu’est-ce qui est le plus présent pour vous maintenant ?',
      'Je vous entends. Mettre des mots sur la journée est déjà un pas posé. Restez avec ce qui est vrai, sans vous presser.',
    ],
    breathing: [
      'Quand le corps se serre, un souffle plus lent peut ouvrir un peu d’espace. Voulez-vous essayer l’exercice de respiration 4-4-6 ?',
    ],
    grounding: [
      'Si les pensées s’emballent, revenir aux sens peut vous ancrer ici. L’exercice 5-4-3-2-1 est prêt si vous le souhaitez.',
    ],
    quotes: [
      'Il est permis de chercher une parole douce quand la journée est lourde. Une courte réflexion est là si vous en avez envie.',
    ],
  },
};

export function matchWellnessExercise(text: string): WellnessExerciseId | null {
  const haystack = (text ?? '').toLowerCase();
  if (!haystack.trim()) {
    return null;
  }

  const ranked: WellnessExerciseId[] = ['grounding', 'breathing', 'quotes'];
  for (const exerciseId of ranked) {
    const hits = EXERCISE_KEYWORDS[exerciseId].some((keyword) => haystack.includes(keyword));
    if (hits) {
      return exerciseId;
    }
  }
  return null;
}

export function pickPlaceholderReply(
  language: SupportedLanguage,
  exercise: WellnessExerciseId | null,
  message: string,
): string {
  const pack = REPLIES[language] ?? REPLIES.en;
  const options = pack[exercise ?? 'default'] ?? pack.default;
  const index = Math.abs(message.length) % options.length;
  return options[index] ?? pack.default[0] ?? REPLIES.en.default[0];
}

export class PlaceholderConversationResponder implements IConversationResponder {
  public static readonly MODEL_VERSION = 'placeholder-supportive-v1';

  private readonly sentiment = new DeterministicMockSentimentAnalyzer();

  public async respond(input: ConversationRespondInput): Promise<ConversationReply> {
    const exercise = matchWellnessExercise(input.message);
    const sentiment = await this.sentiment.analyze(input.message, input.language);
    const replyText = pickPlaceholderReply(input.language, exercise, input.message);

    return {
      replyText,
      recommendedExercise: exercise,
      sentimentPlaceholder: (sentiment.sentiment ?? 'neutral') as SentimentLabel,
      isPlaceholder: true,
      modelVersion: PlaceholderConversationResponder.MODEL_VERSION,
    };
  }
}
