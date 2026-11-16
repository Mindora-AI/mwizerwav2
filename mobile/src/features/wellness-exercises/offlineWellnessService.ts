/**
 * Offline Wellness Resources & Guided Exercises (Section 1.12).
 * Includes:
 * 1. Guided 4-4-6 Breathing Timer with screen-reader announcements
 * 2. 5-4-3-2-1 Sensory Grounding Exercise
 * 3. Preloaded Rwandan Motivational Reflections & Quotes
 * 4. Basic Non-Clinical Mental Health Education
 */

import type { SupportedLanguage } from '../../localization/types.ts';

export type BreathingPhase = 'inhale' | 'hold' | 'exhale';

export interface BreathingStepState {
  readonly phase: BreathingPhase;
  readonly durationSeconds: number;
  readonly instruction: Readonly<Record<SupportedLanguage, string>>;
  readonly accessibilityAnnouncement: Readonly<Record<SupportedLanguage, string>>;
}

export const GUIDED_BREATHING_SEQUENCE: readonly BreathingStepState[] = [
  {
    phase: 'inhale',
    durationSeconds: 4,
    instruction: {
      rw: 'Injiza umwuka mu mazuru witonze (amasegonda 4)',
      en: 'Inhale gently through your nose (4 seconds)',
      fr: 'Inspirez doucement par le nez (4 secondes)',
    },
    accessibilityAnnouncement: {
      rw: 'Injiza umwuka mu gihe cy’amasegonda ane',
      en: 'Breathe in slowly for four seconds',
      fr: 'Inspirez lentement pendant quatre secondes',
    },
  },
  {
    phase: 'hold',
    durationSeconds: 4,
    instruction: {
      rw: 'Fata umwuka mu mutuzo (amasegonda 4)',
      en: 'Hold softly (4 seconds)',
      fr: 'Retenez doucement votre souffle (4 secondes)',
    },
    accessibilityAnnouncement: {
      rw: 'Fata umwuka amasegonda ane',
      en: 'Hold your breath gently for four seconds',
      fr: 'Retenez votre souffle pendant quatre secondes',
    },
  },
  {
    phase: 'exhale',
    durationSeconds: 6,
    instruction: {
      rw: 'Sohora umwuka gahoro cyane (amasegonda 6)',
      en: 'Exhale slowly and release tension (6 seconds)',
      fr: 'Expirez très lentement (6 secondes)',
    },
    accessibilityAnnouncement: {
      rw: 'Sohora umwuka gahoro mu masegonda atandatu',
      en: 'Exhale slowly for six seconds',
      fr: 'Expirez lentement pendant six secondes',
    },
  },
];

export interface GroundingStep {
  readonly count: 5 | 4 | 3 | 2 | 1;
  readonly senseKey: 'sight' | 'touch' | 'hearing' | 'smell' | 'gratitude';
  readonly prompt: Readonly<Record<SupportedLanguage, string>>;
}

export const GROUNDING_54321_STEPS: readonly GroundingStep[] = [
  {
    count: 5,
    senseKey: 'sight',
    prompt: {
      rw: 'Garagaza ibintu 5 ubona hafi yawe ubu.',
      en: 'Notice 5 things you can see around you right now.',
      fr: 'Nommez 5 choses que vous pouvez voir autour de vous.',
    },
  },
  {
    count: 4,
    senseKey: 'touch',
    prompt: {
      rw: 'Garagaza ibintu 4 ushobora gukoraho ukabyumva.',
      en: 'Notice 4 things you can physically feel or touch.',
      fr: 'Notez 4 choses que vous pouvez toucher.',
    },
  },
  {
    count: 3,
    senseKey: 'hearing',
    prompt: {
      rw: 'Tega amatwi amajwi 3 wumva aho uri.',
      en: 'Listen for 3 distinct sounds near or far.',
      fr: 'Écoutez 3 sons distincts autour de vous.',
    },
  },
  {
    count: 2,
    senseKey: 'smell',
    prompt: {
      rw: 'Zirikana impumuro 2 ushobora kumva mu mwuka.',
      en: 'Notice 2 scents in the air or surroundings.',
      fr: 'Remarquez 2 odeurs dans votre environnement.',
    },
  },
  {
    count: 1,
    senseKey: 'gratitude',
    prompt: {
      rw: 'Vuga ikintu 1 cyiza wibuka cyangwa ushimira uyu munsi.',
      en: 'Name 1 steady truth or small thing you appreciate today.',
      fr: 'Nommez 1 chose apaisante ou positive aujourd’hui.',
    },
  },
];

export const OFFLINE_MOTIVATIONAL_QUOTES: readonly Readonly<Record<SupportedLanguage, string>>[] = [
  {
    rw: 'Ijoro rirakura rikabyara amanywa. Ibihe bigoye birashira.',
    en: 'Even the longest night gives way to morning. Difficult seasons pass.',
    fr: 'Même la nuit la plus longue finit par laisser place au jour.',
  },
  {
    rw: 'Intambwe imwe mu mutuzo iruta kwiruka mu rujijo.',
    en: 'One calm step forward is stronger than rushing in distress.',
    fr: 'Un seul pas posé dans le calme vaut mieux que de courir dans la tourmente.',
  },
  {
    rw: 'Kwiyitaho si ukwikunda; ni ukubungabunga ubuzima bwawe.',
    en: 'Caring for your emotional well-being is not selfish; it sustains your life.',
    fr: 'Prendre soin de son esprit n’est pas égoïste, c’est préserver sa vie.',
  },
  {
    rw: 'Gusaba ubufasha ni ikimenyetso cy’ubutwari, si intege nke.',
    en: 'Reaching out for support is an act of courage, never weakness.',
    fr: 'Demander de l’aide est un acte de courage, jamais une faiblesse.',
  },
];

export const OFFLINE_EDUCATION_MODULES: readonly {
  readonly id: string;
  readonly title: Readonly<Record<SupportedLanguage, string>>;
  readonly points: Readonly<Record<SupportedLanguage, readonly string[]>>;
}[] = [
  {
    id: 'edu-emotions-not-diagnosis',
    title: {
      rw: 'Amarangamutima asanzwe n’isuzuma rya muganga',
      en: 'Everyday Emotions vs. Clinical Care',
      fr: 'Émotions quotidiennes et accompagnement clinique',
    },
    points: {
      rw: [
        'Kumva ubabaye, unaniwe, cyangwa uhangayitse rimwe na rimwe ni ibisanzwe ku muntu wese.',
        'Kwandika mu ikayi bigufasha kubona imigendekere y’amarangamutima yawe mu mutuzo.',
        'Niba agahinda cyangwa ubwoba bikomeje igihe kirekire bikabangamira ubuzima bwa buri munsi, vugisha umujyanama wemewe cyangwa uhamagare 114.',
      ],
      en: [
        'Experiencing heavy, tired, or anxious moments is a natural part of being human.',
        'Journaling helps you notice patterns without judgment while keeping your thoughts private.',
        'When distress persists or interferes with daily life, connecting with a licensed Rwandan professional or calling 114 provides real human care.',
      ],
      fr: [
        'Ressentir de la tristesse, de la fatigue ou de l’inquiétude fait partie de la vie.',
        'Le journal aide à observer ses émotions avec bienveillance et sans jugement.',
        'Si la détresse persiste au quotidien, contacter un professionnel vérifié au Rwanda ou appeler le 114 apporte un soutien humain essentiel.',
      ],
    },
  },
];
