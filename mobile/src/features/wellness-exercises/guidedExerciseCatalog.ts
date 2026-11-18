/**
 * Guided wellness exercise catalog — calm, non-clinical scripts (rw / en / fr).
 */

import type { SupportedLanguage } from '../../localization/types.ts';
import type { MwizerwaIconName } from '../../shared/components/IconSystem.tsx';

export type ExerciseCategory = 'grounding' | 'breathing' | 'body';

export type BreathPhaseVisual =
  | 'inhale'
  | 'hold'
  | 'exhale'
  | 'hold_empty'
  | 'double_inhale'
  | 'rest';

export interface GuidedExerciseStep {
  readonly id: string;
  readonly instruction: Readonly<Record<SupportedLanguage, string>>;
  /** Auto-advance timer; omit for tap-to-continue */
  readonly durationSeconds?: number;
  readonly breathPhase?: BreathPhaseVisual;
  readonly requireConfirm?: boolean;
}

export interface GuidedExerciseDefinition {
  readonly id: string;
  readonly category: ExerciseCategory;
  readonly icon: MwizerwaIconName;
  readonly durationMinutes: string;
  readonly title: Readonly<Record<SupportedLanguage, string>>;
  readonly description: Readonly<Record<SupportedLanguage, string>>;
  readonly steps: readonly GuidedExerciseStep[];
}

function L(
  en: string,
  rw: string,
  fr: string,
): Readonly<Record<SupportedLanguage, string>> {
  return { en, rw, fr };
}

function timed(
  id: string,
  seconds: number,
  instruction: Readonly<Record<SupportedLanguage, string>>,
  breathPhase?: BreathPhaseVisual,
): GuidedExerciseStep {
  return { id, durationSeconds: seconds, instruction, breathPhase };
}

function tap(
  id: string,
  instruction: Readonly<Record<SupportedLanguage, string>>,
): GuidedExerciseStep {
  return { id, requireConfirm: true, instruction };
}

function expandCycles(
  prefix: string,
  cycles: number,
  phases: readonly {
    readonly seconds: number;
    readonly instruction: Readonly<Record<SupportedLanguage, string>>;
    readonly breathPhase: BreathPhaseVisual;
  }[],
): GuidedExerciseStep[] {
  const out: GuidedExerciseStep[] = [];
  for (let c = 1; c <= cycles; c += 1) {
    for (let p = 0; p < phases.length; p += 1) {
      const phase = phases[p]!;
      out.push(
        timed(
          `${prefix}-c${c}-p${p}`,
          phase.seconds,
          phase.instruction,
          phase.breathPhase,
        ),
      );
    }
  }
  return out;
}

/** 5-4-3-2-1 Grounding */
export const EXERCISE_GROUNDING_54321: GuidedExerciseDefinition = {
  id: 'grounding-54321',
  category: 'grounding',
  icon: 'sparkles',
  durationMinutes: '2–4',
  title: L('5-4-3-2-1 Grounding', 'Umwitozo 5-4-3-2-1', 'Ancrage 5-4-3-2-1'),
  description: L(
    'Return to your senses with a gentle, step-by-step grounding practice.',
    'Subira ku buryo bwo kumva hakoreshejwe umwitozo woroheye.',
    'Revenez à vos sens grâce à une pratique d’ancrage douce et guidée.',
  ),
  steps: [
    tap(
      'g-breath',
      L(
        'Take one slow breath in and out.',
        'Fata umwuka umwe gahoro uwinjize n’usohora.',
        'Prenez une respiration lente, inspirez puis expirez.',
      ),
    ),
    tap(
      'g-5',
      L(
        'Look around and name 5 things you can see. Notice small details.',
        'Reba aha uri hanyuma wite ku bintu 5 ubona. Reba ibirango bito.',
        'Regardez autour de vous et nommez 5 choses que vous voyez. Remarquez les petits détails.',
      ),
    ),
    tap(
      'g-4',
      L(
        'Now notice 4 things you can touch or feel (your feet on the floor, your clothes, the chair, the air).',
        'Ubu zirikana ibintu 4 ushobora gukoraho cyangwa kumva (ibirenge ku butaka, imyenda, intebe, umwuka).',
        'Remarquez 4 choses que vous pouvez toucher ou sentir (vos pieds au sol, vos vêtements, la chaise, l’air).',
      ),
    ),
    tap(
      'g-3',
      L(
        'Listen and name 3 things you can hear.',
        'Tega amatwi hanyuma wite ku majwi 3 wumva.',
        'Écoutez et nommez 3 choses que vous entendez.',
      ),
    ),
    tap(
      'g-2',
      L(
        'Notice 2 things you can smell (or two smells you like).',
        'Zirikana impumuro 2 ushobora kumva (cyangwa ebyiri ukunda).',
        'Remarquez 2 odeurs (ou deux odeurs que vous aimez).',
      ),
    ),
    tap(
      'g-1',
      L(
        'Finally, notice 1 thing you can taste.',
        'Nyuma, zirikana ikintu 1 ushobora kubona uburyohe.',
        'Enfin, remarquez 1 chose que vous pouvez goûter.',
      ),
    ),
    tap(
      'g-close',
      L(
        'Take another slow breath. You are here, in this moment.',
        'Ongera ufashe umwuka gahoro. Uri hano, muri iki gihe.',
        'Reprenez une respiration lente. Vous êtes ici, dans cet instant.',
      ),
    ),
  ],
};

/** Box Breathing 4-4-4-4 */
export const EXERCISE_BOX_BREATHING: GuidedExerciseDefinition = {
  id: 'box-breathing',
  category: 'breathing',
  icon: 'wind',
  durationMinutes: '3–5',
  title: L('Box Breathing', 'Guhumeka kwa Kare', 'Respiration carrée'),
  description: L(
    'A steady 4-second rhythm on each side — inhale, hold, exhale, hold.',
    'Umwitozo wo guhumeka amasegonda 4 kuri buri ruhande — winjize, ufate, usohore, ufate.',
    'Un rythme régulier de 4 secondes : inspirez, retenez, expirez, retenez.',
  ),
  steps: [
    tap(
      'box-intro',
      L(
        'Sit comfortably and relax your shoulders.',
        'Icara neza hanyuma utuze intugu zawe.',
        'Asseyez-vous confortablement et détendez vos épaules.',
      ),
    ),
    ...expandCycles('box', 4, [
      {
        seconds: 4,
        breathPhase: 'inhale',
        instruction: L(
          'Breathe in slowly through your nose for 4 seconds.',
          'Injiza umwuka gahoro mu mazuru amasegonda 4.',
          'Inspirez lentement par le nez pendant 4 secondes.',
        ),
      },
      {
        seconds: 4,
        breathPhase: 'hold',
        instruction: L(
          'Hold your breath gently for 4 seconds.',
          'Fata umwuka mu mutuzo amasegonda 4.',
          'Retenez doucement votre souffle pendant 4 secondes.',
        ),
      },
      {
        seconds: 4,
        breathPhase: 'exhale',
        instruction: L(
          'Breathe out slowly through your mouth for 4 seconds.',
          'Sohora umwuka gahoro mu kanwa amasegonda 4.',
          'Expirez lentement par la bouche pendant 4 secondes.',
        ),
      },
      {
        seconds: 4,
        breathPhase: 'hold_empty',
        instruction: L(
          'Hold again for 4 seconds.',
          'Ongera ufate amasegonda 4.',
          'Retenez encore pendant 4 secondes.',
        ),
      },
    ]),
    tap(
      'box-close',
      L(
        'Notice how your body feels after these calm cycles.',
        'Zirikana uko umubiri wawe wiyumva nyuma y’iyi myitozo.',
        'Remarquez comment votre corps se sent après ces cycles calmes.',
      ),
    ),
  ],
};

/** 4-7-8 Breathing */
export const EXERCISE_478_BREATHING: GuidedExerciseDefinition = {
  id: 'breathing-478',
  category: 'breathing',
  icon: 'wind',
  durationMinutes: '2–4',
  title: L('4-7-8 Breathing', 'Guhumeka 4-7-8', 'Respiration 4-7-8'),
  description: L(
    'A longer exhale helps the body settle. Four gentle rounds.',
    'Gusohora umwuka igihe kirekire bifasha umubiri gutuza. Inshuro ene.',
    'Une expiration plus longue aide le corps à se détendre. Quatre tours doux.',
  ),
  steps: [
    tap(
      '478-intro',
      L(
        'Sit or lie down comfortably.',
        'Icara cyangwa uryamire neza.',
        'Asseyez-vous ou allongez-vous confortablement.',
      ),
    ),
    tap(
      '478-empty',
      L(
        'Breathe out completely through your mouth.',
        'Sohora umwuka wose mu kanwa.',
        'Expirez complètement par la bouche.',
      ),
    ),
    ...expandCycles('478', 4, [
      {
        seconds: 4,
        breathPhase: 'inhale',
        instruction: L(
          'Close your mouth and breathe in quietly through your nose for 4 seconds.',
          'Funga akanwa winjize umwuka mu mazuru amasegonda 4.',
          'Fermez la bouche et inspirez doucement par le nez pendant 4 secondes.',
        ),
      },
      {
        seconds: 7,
        breathPhase: 'hold',
        instruction: L(
          'Hold your breath for 7 seconds.',
          'Fata umwuka amasegonda 7.',
          'Retenez votre souffle pendant 7 secondes.',
        ),
      },
      {
        seconds: 8,
        breathPhase: 'exhale',
        instruction: L(
          'Breathe out slowly through your mouth for 8 seconds.',
          'Sohora umwuka gahoro mu kanwa amasegonda 8.',
          'Expirez lentement par la bouche pendant 8 secondes.',
        ),
      },
    ]),
    tap(
      '478-close',
      L(
        'Let your body relax with each long exhale.',
        'Remeza umubiri wawe mu gusohora umwuka igihe kirekire.',
        'Laissez votre corps se détendre à chaque longue expiration.',
      ),
    ),
  ],
};

/** Diaphragmatic (Belly) Breathing */
export const EXERCISE_BELLY_BREATHING: GuidedExerciseDefinition = {
  id: 'belly-breathing',
  category: 'breathing',
  icon: 'wind',
  durationMinutes: '4–5',
  title: L(
    'Diaphragmatic (Belly) Breathing',
    'Guhumeka mu nda',
    'Respiration diaphragmatique',
  ),
  description: L(
    'Let the belly rise and fall. Soft, slow, steady breathing.',
    'Remeza inda izamuke igasubira hasi. Guhumeka gahoro no mu mutuzo.',
    'Laissez le ventre monter et descendre. Une respiration douce et régulière.',
  ),
  steps: [
    tap(
      'belly-hands',
      L(
        'Place one hand on your chest and one hand on your belly.',
        'Shyira ikiganza kimwe ku gatuza n’ikindi ku nda.',
        'Placez une main sur la poitrine et l’autre sur le ventre.',
      ),
    ),
    ...expandCycles('belly', 6, [
      {
        seconds: 4,
        breathPhase: 'inhale',
        instruction: L(
          'Breathe in slowly through your nose for 4 seconds. Feel your belly rise. Your chest should stay mostly still.',
          'Injiza umwuka gahoro mu mazuru amasegonda 4. Yumva inda izamuka. Igatuza rigomba kuguma ahanini ridahinduka.',
          'Inspirez lentement par le nez pendant 4 secondes. Sentez votre ventre se soulever. La poitrine reste presque immobile.',
        ),
      },
      {
        seconds: 6,
        breathPhase: 'exhale',
        instruction: L(
          'Breathe out slowly through your mouth for 6 seconds. Feel your belly fall.',
          'Sohora umwuka gahoro mu kanwa amasegonda 6. Yumva inda isubira hasi.',
          'Expirez lentement par la bouche pendant 6 secondes. Sentez votre ventre redescendre.',
        ),
      },
    ]),
    tap(
      'belly-close',
      L(
        'Focus only on the movement of your belly. You can stop whenever you feel ready.',
        'Wibande gusa ku kugendagenda kw’inda. Ushobora guhagarara igihe witeguye.',
        'Concentrez-vous uniquement sur le mouvement du ventre. Arrêtez-vous quand vous êtes prêt(e).',
      ),
    ),
  ],
};

/** Physiological Sigh */
export const EXERCISE_PHYSIO_SIGH: GuidedExerciseDefinition = {
  id: 'physiological-sigh',
  category: 'breathing',
  icon: 'wind',
  durationMinutes: '1–2',
  title: L('Physiological Sigh', 'Gusohora umwuka kabiri', 'Soupir physiologique'),
  description: L(
    'A quick reset: double inhale, then a long, full exhale.',
    'Kugira ngo utuze vuba: winjize kabiri, hanyuma usohore igihe kirekire.',
    'Un reset rapide : double inspiration, puis une longue expiration complète.',
  ),
  steps: [
    ...expandCycles('sigh', 5, [
      {
        seconds: 2,
        breathPhase: 'inhale',
        instruction: L(
          'Take a normal breath in through your nose.',
          'Injiza umwuka bisanzwe mu mazuru.',
          'Inspirez normalement par le nez.',
        ),
      },
      {
        seconds: 1,
        breathPhase: 'double_inhale',
        instruction: L(
          'Then take a second, smaller breath in on top of it.',
          'Hanyuma wongeye winjize umwuka muto hejuru yawo.',
          'Puis ajoutez une seconde inspiration plus petite.',
        ),
      },
      {
        seconds: 5,
        breathPhase: 'exhale',
        instruction: L(
          'Now breathe out slowly and fully through your mouth.',
          'Ubu sohora umwuka gahoro kandi wose mu kanwa.',
          'Maintenant expirez lentement et complètement par la bouche.',
        ),
      },
    ]),
    tap(
      'sigh-close',
      L(
        'Notice how your body feels after each long exhale.',
        'Zirikana uko umubiri wawe wiyumva nyuma yo gusohora umwuka igihe kirekire.',
        'Remarquez comment votre corps se sent après chaque longue expiration.',
      ),
    ),
  ],
};

/** Progressive Muscle Relaxation (short) */
export const EXERCISE_PMR_SHORT: GuidedExerciseDefinition = {
  id: 'pmr-short',
  category: 'body',
  icon: 'sparkles',
  durationMinutes: '6–8',
  title: L(
    'Progressive Muscle Relaxation',
    'Gureka imitsi gahoro',
    'Relaxation musculaire progressive',
  ),
  description: L(
    'Gently tense, then release each area of the body.',
    'Komeza imitsi gahoro, hanyuma uyireke ku buryo bworoshye.',
    'Contractez doucement, puis relâchez chaque zone du corps.',
  ),
  steps: [
    tap(
      'pmr-intro',
      L(
        'Sit or lie down comfortably. Take two slow breaths.',
        'Icara cyangwa uryamire neza. Fata umwuka inshuro ebyiri gahoro.',
        'Asseyez-vous ou allongez-vous confortablement. Prenez deux respirations lentes.',
      ),
    ),
    timed(
      'pmr-feet-tense',
      5,
      L(
        'Start with your feet. Gently tense the muscles for 5 seconds.',
        'Tangira ku birenge. Komeza imitsi gahoro amasegonda 5.',
        'Commencez par les pieds. Contractez doucement pendant 5 secondes.',
      ),
      'hold',
    ),
    timed(
      'pmr-feet-release',
      10,
      L(
        'Release and notice the difference for 10 seconds.',
        'Reka hanyuma wite ku itandukaniro amasegonda 10.',
        'Relâchez et remarquez la différence pendant 10 secondes.',
      ),
      'rest',
    ),
    timed(
      'pmr-legs-tense',
      5,
      L(
        'Move to your legs. Tense…',
        'Jya ku maguru. Komeza…',
        'Passez aux jambes. Contractez…',
      ),
      'hold',
    ),
    timed(
      'pmr-legs-release',
      10,
      L('…then release.', '…hanyuma ureke.', '…puis relâchez.'),
      'rest',
    ),
    timed(
      'pmr-stomach-tense',
      5,
      L(
        'Stomach. Tense…',
        'Inda. Komeza…',
        'Ventre. Contractez…',
      ),
      'hold',
    ),
    timed(
      'pmr-stomach-release',
      10,
      L('…then release.', '…hanyuma ureke.', '…puis relâchez.'),
      'rest',
    ),
    timed(
      'pmr-hands-tense',
      5,
      L(
        'Hands and arms. Make fists, tense…',
        'Ibiganza n’amaboko. Kora inkumu, komeza…',
        'Mains et bras. Serrez les poings, contractez…',
      ),
      'hold',
    ),
    timed(
      'pmr-hands-release',
      10,
      L('…then release.', '…hanyuma ureke.', '…puis relâchez.'),
      'rest',
    ),
    timed(
      'pmr-shoulders-tense',
      5,
      L(
        'Shoulders. Raise them toward your ears, hold…',
        'Intugu. Zizamure ujya ku matwi, ufate…',
        'Épaules. Montez-les vers les oreilles, retenez…',
      ),
      'hold',
    ),
    timed(
      'pmr-shoulders-release',
      10,
      L(
        '…then let them drop.',
        '…hanyuma uzireke zisubire hasi.',
        '…puis laissez-les retomber.',
      ),
      'rest',
    ),
    timed(
      'pmr-face-tense',
      5,
      L(
        'Face. Gently scrunch your face…',
        'Isura. Funza isura yawe gahoro…',
        'Visage. Grimacez doucement…',
      ),
      'hold',
    ),
    timed(
      'pmr-face-release',
      10,
      L('…then relax.', '…hanyuma utuze.', '…puis détendez.'),
      'rest',
    ),
    tap(
      'pmr-close',
      L(
        'Take a final slow breath and notice how your whole body feels.',
        'Fata umwuka wa nyuma gahoro hanyuma wite ku buryo umubiri wawe wose wiyumva.',
        'Prenez une dernière respiration lente et remarquez comment tout votre corps se sent.',
      ),
    ),
  ],
};

/** 3-3-3 Grounding (bonus) */
export const EXERCISE_333_GROUNDING: GuidedExerciseDefinition = {
  id: 'grounding-333',
  category: 'grounding',
  icon: 'sparkles',
  durationMinutes: '1–2',
  title: L('3-3-3 Grounding', 'Umwitozo 3-3-3', 'Ancrage 3-3-3'),
  description: L(
    'A quick reset: see, hear, and move.',
    'Kugira ngo utuze vuba: reba, tegera amatwi, kanda.',
    'Un reset rapide : voir, entendre et bouger.',
  ),
  steps: [
    tap(
      '333-see',
      L(
        'Name 3 things you see.',
        'Vuga ibintu 3 ubona.',
        'Nommez 3 choses que vous voyez.',
      ),
    ),
    tap(
      '333-hear',
      L(
        'Name 3 things you hear.',
        'Vuga amajwi 3 wumva.',
        'Nommez 3 choses que vous entendez.',
      ),
    ),
    tap(
      '333-move',
      L(
        'Move 3 parts of your body.',
        'Kanda ibice 3 by’umubiri wawe.',
        'Bougez 3 parties de votre corps.',
      ),
    ),
  ],
};

/** Feet on Floor (bonus) */
export const EXERCISE_FEET_ON_FLOOR: GuidedExerciseDefinition = {
  id: 'feet-on-floor',
  category: 'grounding',
  icon: 'sparkles',
  durationMinutes: '1',
  title: L('Feet on Floor', 'Ibirenge ku butaka', 'Pieds au sol'),
  description: L(
    'Feel the ground supporting you for one quiet minute.',
    'Yumva ubutaka bugushyigikira mu munota umwe w’umutuzo.',
    'Sentez le sol qui vous porte pendant une minute calme.',
  ),
  steps: [
    tap(
      'feet-press',
      L(
        'Press both feet firmly into the floor. Feel the ground supporting you.',
        'Kanda ibirenge byombi ku butaka. Yumva ubutaka bugushyigikira.',
        'Appuyez fermement les deux pieds au sol. Sentez le sol qui vous porte.',
      ),
    ),
    timed(
      'feet-breathe',
      45,
      L(
        'Breathe slowly. Stay with the feeling of support under your feet.',
        'Humeka gahoro. Guma wumva ubushyitsi bw’ubutaka munsi y’ibirenge.',
        'Respirez lentement. Restez avec la sensation de soutien sous vos pieds.',
      ),
      'rest',
    ),
  ],
};

export const GUIDED_EXERCISE_CATALOG: readonly GuidedExerciseDefinition[] = [
  EXERCISE_GROUNDING_54321,
  EXERCISE_BOX_BREATHING,
  EXERCISE_478_BREATHING,
  EXERCISE_BELLY_BREATHING,
  EXERCISE_PHYSIO_SIGH,
  EXERCISE_PMR_SHORT,
  EXERCISE_333_GROUNDING,
  EXERCISE_FEET_ON_FLOOR,
];

export function getGuidedExerciseById(
  id: string | undefined,
): GuidedExerciseDefinition | null {
  if (!id) {
    return null;
  }
  return GUIDED_EXERCISE_CATALOG.find((item) => item.id === id) ?? null;
}

/** Map conversation recommendation sections to a default guided exercise. */
export function exerciseIdForConversationSection(
  section: 'breathing' | 'grounding' | 'phrases' | string,
): string {
  if (section === 'grounding') {
    return 'grounding-54321';
  }
  if (section === 'breathing') {
    return 'box-breathing';
  }
  return 'grounding-54321';
}
