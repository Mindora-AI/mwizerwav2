/**
 * Offline wellness resources — guided exercises, quotes, and education.
 * Full guided scripts live in guidedExerciseCatalog.ts.
 */

import type { SupportedLanguage } from '../../localization/types.ts';
import {
  EXERCISE_BOX_BREATHING,
  EXERCISE_GROUNDING_54321,
  GUIDED_EXERCISE_CATALOG,
} from './guidedExerciseCatalog.ts';

export type BreathingPhase = 'inhale' | 'hold' | 'exhale';

export interface BreathingStepState {
  readonly phase: BreathingPhase;
  readonly durationSeconds: number;
  readonly instruction: Readonly<Record<SupportedLanguage, string>>;
  readonly accessibilityAnnouncement: Readonly<Record<SupportedLanguage, string>>;
}

/** Legacy 3-phase sequence used by older screens/tests (maps to box inhale/hold/exhale). */
export const GUIDED_BREATHING_SEQUENCE: readonly BreathingStepState[] = [
  {
    phase: 'inhale',
    durationSeconds: 4,
    instruction: {
      rw: 'Injiza umwuka gahoro mu mazuru amasegonda 4.',
      en: 'Breathe in slowly through your nose for 4 seconds.',
      fr: 'Inspirez lentement par le nez pendant 4 secondes.',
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
      rw: 'Fata umwuka mu mutuzo amasegonda 4.',
      en: 'Hold your breath gently for 4 seconds.',
      fr: 'Retenez doucement votre souffle pendant 4 secondes.',
    },
    accessibilityAnnouncement: {
      rw: 'Fata umwuka amasegonda ane',
      en: 'Hold your breath gently for four seconds',
      fr: 'Retenez votre souffle pendant quatre secondes',
    },
  },
  {
    phase: 'exhale',
    durationSeconds: 4,
    instruction: {
      rw: 'Sohora umwuka gahoro mu kanwa amasegonda 4.',
      en: 'Breathe out slowly through your mouth for 4 seconds.',
      fr: 'Expirez lentement par la bouche pendant 4 secondes.',
    },
    accessibilityAnnouncement: {
      rw: 'Sohora umwuka gahoro mu masegonda ane',
      en: 'Exhale slowly for four seconds',
      fr: 'Expirez lentement pendant quatre secondes',
    },
  },
];

export interface GroundingStep {
  readonly count: 5 | 4 | 3 | 2 | 1;
  readonly senseKey: 'sight' | 'touch' | 'hearing' | 'smell' | 'taste';
  readonly prompt: Readonly<Record<SupportedLanguage, string>>;
}

export const GROUNDING_54321_STEPS: readonly GroundingStep[] = [
  {
    count: 5,
    senseKey: 'sight',
    prompt: {
      rw: 'Reba aha uri hanyuma wite ku bintu 5 ubona. Reba ibirango bito.',
      en: 'Look around and name 5 things you can see. Notice small details.',
      fr: 'Regardez autour de vous et nommez 5 choses que vous voyez. Remarquez les petits détails.',
    },
  },
  {
    count: 4,
    senseKey: 'touch',
    prompt: {
      rw: 'Zirikana ibintu 4 ushobora gukoraho cyangwa kumva.',
      en: 'Now notice 4 things you can touch or feel.',
      fr: 'Remarquez 4 choses que vous pouvez toucher ou sentir.',
    },
  },
  {
    count: 3,
    senseKey: 'hearing',
    prompt: {
      rw: 'Tega amatwi hanyuma wite ku majwi 3 wumva.',
      en: 'Listen and name 3 things you can hear.',
      fr: 'Écoutez et nommez 3 choses que vous entendez.',
    },
  },
  {
    count: 2,
    senseKey: 'smell',
    prompt: {
      rw: 'Zirikana impumuro 2 ushobora kumva (cyangwa ebyiri ukunda).',
      en: 'Notice 2 things you can smell (or two smells you like).',
      fr: 'Remarquez 2 odeurs (ou deux odeurs que vous aimez).',
    },
  },
  {
    count: 1,
    senseKey: 'taste',
    prompt: {
      rw: 'Zirikana ikintu 1 ushobora kubona uburyohe.',
      en: 'Finally, notice 1 thing you can taste.',
      fr: 'Enfin, remarquez 1 chose que vous pouvez goûter.',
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

export {
  EXERCISE_BOX_BREATHING,
  EXERCISE_GROUNDING_54321,
  GUIDED_EXERCISE_CATALOG,
};
