/**
 * Offline-first community feed. Public, non-clinical reflections only.
 * Local posts never leave the device unless a future explicit share flow is added.
 */

import type { SupportedLanguage } from '../../localization/types.ts';

export interface CommunityPost {
  readonly id: string;
  readonly author: Readonly<Record<SupportedLanguage, string>>;
  readonly body: Readonly<Record<SupportedLanguage, string>>;
  readonly topic: string;
  readonly createdAt: string;
  readonly isLocalOnly: boolean;
}

export const SEEDED_COMMUNITY_POSTS: readonly CommunityPost[] = [
  {
    id: 'community-gasabo-morning',
    author: {
      rw: 'Umuturanyi i Gasabo',
      en: 'A neighbor in Gasabo',
      fr: 'Un voisin à Gasabo',
    },
    body: {
      rw: 'Uyu munsi natangiye n’amasegonda make yo guhumeka. Sinavugaga ko byahumura, ariko umtiman wanjye waratuje gato.',
      en: 'I started today with a few slow breaths. I did not expect much, but my chest felt a little quieter.',
      fr: 'J’ai commencé la journée par quelques souffles lents. Je n’attendais pas grand-chose, et pourtant la poitrine s’est un peu apaisée.',
    },
    topic: 'breathing',
    createdAt: '2026-11-16T07:20:00Z',
    isLocalOnly: false,
  },
  {
    id: 'community-huye-walk',
    author: {
      rw: 'Umunyeshuri i Huye',
      en: 'A student in Huye',
      fr: 'Un étudiant à Huye',
    },
    body: {
      rw: 'Nagiye kugenda gato nyuma y’isomo. Si byinshi, ariko byamfashije kureka umutwaro wo mu mutwe.',
      en: 'I took a short walk after class. It was small, and it still helped me set the day’s weight down.',
      fr: 'J’ai fait une courte marche après le cours. C’était simple, et cela m’a aidé à poser le poids de la journée.',
    },
    topic: 'grounding',
    createdAt: '2026-11-15T16:05:00Z',
    isLocalOnly: false,
  },
  {
    id: 'community-musanze-hope',
    author: {
      rw: 'Umubyeyi i Musanze',
      en: 'A parent in Musanze',
      fr: 'Un parent à Musanze',
    },
    body: {
      rw: 'Umunsi wari muremure. Nasomye ijambo ry’icyizere, none ndibutse ko ntafite kugira uwo wese.',
      en: 'The day felt long. I read one hopeful line and remembered I do not have to carry it alone.',
      fr: 'La journée était longue. Une courte parole d’espoir m’a rappelé que je n’ai pas à tout porter seul.',
    },
    topic: 'hope',
    createdAt: '2026-11-14T20:40:00Z',
    isLocalOnly: false,
  },
  {
    id: 'community-rubavu-evening',
    author: {
      rw: 'Umukozi i Rubavu',
      en: 'A worker in Rubavu',
      fr: 'Un travailleur à Rubavu',
    },
    body: {
      rw: 'Nasize umwanya wo kwandika amagambo atatu gusa. Byari bihagije kuri uyu munsi.',
      en: 'I left space to write three honest words. That was enough for this evening.',
      fr: 'Je me suis accordé trois mots honnêtes. C’était suffisant pour ce soir.',
    },
    topic: 'journal',
    createdAt: '2026-11-13T18:12:00Z',
    isLocalOnly: false,
  },
];

export function createLocalCommunityPost(params: {
  readonly body: string;
  readonly language: SupportedLanguage;
}): CommunityPost {
  const stamp = new Date().toISOString();
  const you: Record<SupportedLanguage, string> = {
    rw: 'Wowe (kuri iyi telefone)',
    en: 'You (on this device)',
    fr: 'Vous (sur cet appareil)',
  };
  return {
    id: `local-${Date.now().toString(36)}`,
    author: you,
    body: {
      rw: params.language === 'rw' ? params.body : params.body,
      en: params.language === 'en' ? params.body : params.body,
      fr: params.language === 'fr' ? params.body : params.body,
    },
    topic: 'local',
    createdAt: stamp,
    isLocalOnly: true,
  };
}
