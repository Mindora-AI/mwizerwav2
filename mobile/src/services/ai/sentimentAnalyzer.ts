/**
 * Clean, Replaceable Sentiment Analysis Port & Deterministic Mock Adapter (Section 1.5).
 *
 * Rules:
 * - Sentiment classification is NOT a clinical diagnosis.
 * - Never claims to predict suicide, diagnose depression, or recommend treatment.
 * - Clearly identifies mock results (`modelVersion: 'mock-deterministic-v1'`, `status: 'mock_completed'`).
 * - Can be swapped for the future on-device AI model without modifying the journaling module.
 */

import type { SupportedLanguage } from '../../localization/types.ts';

export type SentimentLabel = 'positive' | 'neutral' | 'negative';

export interface SentimentResult {
  readonly sentiment: SentimentLabel;
  readonly confidence: number | null;
  readonly modelVersion: string | null;
  readonly status: string;
  readonly isMock: boolean;
  readonly nonClinicalNotice: string;
}

export interface ISentimentAnalyzer {
  analyze(text: string, language: SupportedLanguage): Promise<SentimentResult>;
}

const POSITIVE_TOKENS: Readonly<Record<SupportedLanguage, ReadonlySet<string>>> = {
  rw: new Set([
    'ibyishimo',
    'nishimye',
    'amahoro',
    'icyizere',
    'ndatuje',
    'byiza',
    'shimira',
    'ndanezerewe',
    'umunezero',
    'imbaraga',
    'ihumure',
    'urukundo',
  ]),
  en: new Set([
    'calm',
    'grateful',
    'peaceful',
    'hopeful',
    'happy',
    'relieved',
    'strong',
    'joy',
    'better',
    'thankful',
    'confident',
    'supported',
  ]),
  fr: new Set([
    'calme',
    'reconnaissant',
    'paisible',
    'espoir',
    'heureux',
    'heureuse',
    'soulage',
    'fort',
    'joie',
    'mieux',
    'serein',
    'confiant',
  ]),
};

const NEGATIVE_TOKENS: Readonly<Record<SupportedLanguage, ReadonlySet<string>>> = {
  rw: new Set([
    'agahinda',
    'ubwoba',
    'ndaniwe',
    'umunaniro',
    'irungu',
    'ububabare',
    'ndababaye',
    'umujinya',
    'guhangayika',
    'kwiheba',
    'remerewe',
  ]),
  en: new Set([
    'sad',
    'anxious',
    'tired',
    'exhausted',
    'lonely',
    'overwhelmed',
    'afraid',
    'angry',
    'worried',
    'heavy',
    'stressed',
    'hurt',
  ]),
  fr: new Set([
    'triste',
    'anxieux',
    'fatigue',
    'epuise',
    'seul',
    'submerge',
    'peur',
    'colere',
    'inquiet',
    'lourd',
    'stresse',
    'blesse',
  ]),
};

const NON_CLINICAL_NOTICE_BY_LANG: Readonly<Record<SupportedLanguage, string>> = {
  rw: 'Isuzuma ry’igerageza (Mock): Si isuzuma rya muganga.',
  en: 'Preview Mock Indicator: Approximate tone reflection, not a clinical assessment.',
  fr: 'Indicateur de démonstration (Mock) : Repère approximatif, non clinique.',
};

export class DeterministicMockSentimentAnalyzer implements ISentimentAnalyzer {
  public static readonly MODEL_VERSION = 'mock-deterministic-v1';

  public async analyze(text: string, language: SupportedLanguage): Promise<SentimentResult> {
    const clean = (text ?? '').trim().toLowerCase();
    const notice = NON_CLINICAL_NOTICE_BY_LANG[language] ?? NON_CLINICAL_NOTICE_BY_LANG.en;

    if (!clean) {
      return {
        sentiment: 'neutral',
        confidence: null,
        modelVersion: DeterministicMockSentimentAnalyzer.MODEL_VERSION,
        status: 'mock_empty_input',
        isMock: true,
        nonClinicalNotice: notice,
      };
    }

    const words = clean.split(/[^a-z\u00C0-\u017F']+/i).filter(Boolean);
    let posHits = 0;
    let negHits = 0;

    for (const word of words) {
      if (
        POSITIVE_TOKENS.rw.has(word) ||
        POSITIVE_TOKENS.en.has(word) ||
        POSITIVE_TOKENS.fr.has(word) ||
        POSITIVE_TOKENS[language]?.has(word)
      ) {
        posHits += 1;
      }
      if (
        NEGATIVE_TOKENS.rw.has(word) ||
        NEGATIVE_TOKENS.en.has(word) ||
        NEGATIVE_TOKENS.fr.has(word) ||
        NEGATIVE_TOKENS[language]?.has(word)
      ) {
        negHits += 1;
      }
    }

    if (posHits === 0 && negHits === 0) {
      return {
        sentiment: 'neutral',
        confidence: 0.6,
        modelVersion: DeterministicMockSentimentAnalyzer.MODEL_VERSION,
        status: 'mock_completed',
        isMock: true,
        nonClinicalNotice: notice,
      };
    }

    if (posHits === negHits) {
      return {
        sentiment: 'neutral',
        confidence: 0.6,
        modelVersion: DeterministicMockSentimentAnalyzer.MODEL_VERSION,
        status: 'mock_completed',
        isMock: true,
        nonClinicalNotice: notice,
      };
    }

    if (posHits > negHits) {
      const confidence = Math.min(0.92, Number((0.62 + (posHits - negHits) * 0.08).toFixed(2)));
      return {
        sentiment: 'positive',
        confidence,
        modelVersion: DeterministicMockSentimentAnalyzer.MODEL_VERSION,
        status: 'mock_completed',
        isMock: true,
        nonClinicalNotice: notice,
      };
    }

    const confidence = Math.min(0.92, Number((0.62 + (negHits - posHits) * 0.08).toFixed(2)));
    return {
      sentiment: 'negative',
      confidence,
      modelVersion: DeterministicMockSentimentAnalyzer.MODEL_VERSION,
      status: 'mock_completed',
      isMock: true,
      nonClinicalNotice: notice,
    };
  }
}
