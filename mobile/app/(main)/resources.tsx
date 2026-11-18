/**
 * Wellness Exercises — guided catalog with step-by-step player.
 */

import { useEffect, useMemo, useState, type JSX } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  KINYARWANDA_PHRASE_LIBRARY,
  searchPhraseLibrary,
  type EmotionalCategory,
} from '../../src/features/resources/kinyarwandaPhraseLibrary.ts';
import { GuidedExercisePlayer } from '../../src/features/wellness-exercises/GuidedExercisePlayer.tsx';
import {
  exerciseIdForConversationSection,
  getGuidedExerciseById,
  GUIDED_EXERCISE_CATALOG,
  type GuidedExerciseDefinition,
} from '../../src/features/wellness-exercises/guidedExerciseCatalog.ts';
import { OFFLINE_MOTIVATIONAL_QUOTES } from '../../src/features/wellness-exercises/offlineWellnessService.ts';
import { formatLocalizedDate } from '../../src/localization/index.ts';
import {
  Emergency114ConfirmationModal,
  NonClinicalBanner,
  OutlinedEditorialCard,
  PrimaryButton,
  ScreenContainer,
  SearchInputField,
  WarmSurfaceCard,
} from '../../src/shared/components/DesignSystem.tsx';
import { AppIcon } from '../../src/shared/components/IconSystem.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  FONT_FAMILIES,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../../src/shared/theme/tokens.ts';

type LibraryTab = 'hub' | 'quotes' | 'phrases' | 'therapists';

const PHRASE_CATEGORIES: readonly ('all' | EmotionalCategory)[] = [
  'all',
  'calm',
  'anxiety',
  'sadness',
  'hope',
  'joy',
  'gratitude',
  'exhaustion',
  'overwhelm',
];

const RWANDA_DISTRICTS: readonly string[] = [
  'all',
  'Gasabo',
  'Nyarugenge',
  'Huye',
  'Burera',
  'Musanze',
  'Rubavu',
  'Rwamagana',
  'Muhanga',
  'Karongi',
];

const PRIMARY_IDS = new Set([
  'grounding-54321',
  'box-breathing',
  'breathing-478',
  'belly-breathing',
  'physiological-sigh',
  'pmr-short',
]);

const QUICK_IDS = new Set(['grounding-333', 'feet-on-floor']);

function resolveInitialExerciseId(
  section: string | undefined,
  exercise: string | undefined,
): string | null {
  if (exercise && getGuidedExerciseById(exercise)) {
    return exercise;
  }
  if (section === 'breathing' || section === 'grounding' || section === 'phrases') {
    if (section === 'phrases') {
      return null;
    }
    return exerciseIdForConversationSection(section);
  }
  return null;
}

export default function ResourcesAndDirectoryScreen(): JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{
    section?: string | string[];
    exercise?: string | string[];
  }>();
  const { state, dict, store } = useAppStore();
  const lang = state.language;

  const requestedSection = Array.isArray(params.section) ? params.section[0] : params.section;
  const requestedExercise = Array.isArray(params.exercise) ? params.exercise[0] : params.exercise;

  const [libraryTab, setLibraryTab] = useState<LibraryTab>(() => {
    if (requestedSection === 'quotes') {
      return 'quotes';
    }
    if (requestedSection === 'phrases') {
      return 'phrases';
    }
    if (requestedSection === 'therapists') {
      return 'therapists';
    }
    return 'hub';
  });
  const [activeExerciseId, setActiveExerciseId] = useState<string | null>(() =>
    resolveInitialExerciseId(requestedSection, requestedExercise),
  );
  const [voiceGuidance, setVoiceGuidance] = useState(false);
  const [emergencyModalVisible, setEmergencyModalVisible] = useState(false);
  const [phraseQuery, setPhraseQuery] = useState('');
  const [phraseCategory, setPhraseCategory] = useState<'all' | EmotionalCategory>('all');
  const [selectedDistrict, setSelectedDistrict] = useState('all');

  useEffect(() => {
    if (requestedSection === 'quotes') {
      setLibraryTab('quotes');
      setActiveExerciseId(null);
      return;
    }
    if (requestedSection === 'phrases') {
      setLibraryTab('phrases');
      setActiveExerciseId(null);
      return;
    }
    if (requestedSection === 'therapists') {
      setLibraryTab('therapists');
      setActiveExerciseId(null);
      return;
    }
    const nextId = resolveInitialExerciseId(requestedSection, requestedExercise);
    if (nextId) {
      setLibraryTab('hub');
      setActiveExerciseId(nextId);
    }
  }, [requestedExercise, requestedSection]);

  const activeExercise = useMemo(
    () => getGuidedExerciseById(activeExerciseId ?? undefined),
    [activeExerciseId],
  );

  const primaryExercises = GUIDED_EXERCISE_CATALOG.filter((item) => PRIMARY_IDS.has(item.id));
  const quickExercises = GUIDED_EXERCISE_CATALOG.filter((item) => QUICK_IDS.has(item.id));

  const matchingPhrases = searchPhraseLibrary({
    query: phraseQuery,
    category: phraseCategory === 'all' ? undefined : phraseCategory,
  });
  const matchingTherapists = store.therapistDirectory.listTherapists({
    district: selectedDistrict === 'all' ? undefined : selectedDistrict,
  });
  const isStaleVerification = store.therapistDirectory.isVerificationStale();

  const categoryLabel = (exercise: GuidedExerciseDefinition): string => {
    if (exercise.category === 'breathing') {
      return dict.resources.categoryBreathing;
    }
    if (exercise.category === 'body') {
      return dict.resources.categoryBody;
    }
    return dict.resources.categoryGrounding;
  };

  const openExercise = (id: string): void => {
    setLibraryTab('hub');
    setActiveExerciseId(id);
  };

  return (
    <ScreenContainer
      overline={dict.resources.exercisesOverline}
      title={dict.resources.screenTitle}
      subtitle={dict.common.nonClinicalBadge}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyModalVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      {activeExercise ? (
        <GuidedExercisePlayer
          exercise={activeExercise}
          language={lang}
          voiceEnabled={voiceGuidance}
          onToggleVoice={() => {
            if (voiceGuidance) {
              store.textToSpeech.stop();
            }
            setVoiceGuidance((prev) => !prev);
          }}
          onSpeak={(text) => {
            void store.textToSpeech.speak(text, lang);
          }}
          onStopSpeak={() => store.textToSpeech.stop()}
          onClose={() => {
            store.textToSpeech.stop();
            setActiveExerciseId(null);
          }}
          copy={{
            start: dict.resources.playerStart,
            pause: dict.resources.playerPause,
            resume: dict.resources.playerResume,
            next: dict.resources.playerNext,
            back: dict.common.back,
            done: dict.resources.playerDone,
            startAgain: dict.resources.playerStartAgain,
            voiceOn: dict.resources.playerVoiceOn,
            voiceOff: dict.resources.playerVoiceOff,
            stepOf: dict.resources.playerStepOf,
            completed: dict.resources.playerCompleted,
          }}
        />
      ) : null}

      {!activeExercise && libraryTab === 'hub' ? (
        <View style={styles.hubStack}>
          <View style={styles.exerciseGrid}>
            {primaryExercises.map((exercise) => (
              <Pressable
                key={exercise.id}
                accessibilityRole="button"
                onPress={() => openExercise(exercise.id)}
                style={styles.exerciseCard}
              >
                <View style={styles.exerciseIconOrb}>
                  <AppIcon name={exercise.icon} size={20} color={BRAND_PALETTE.deepNavy} />
                </View>
                <Text style={styles.exerciseMeta}>
                  {categoryLabel(exercise)} · {exercise.durationMinutes} min
                </Text>
                <Text style={styles.exerciseCardTitle}>{exercise.title[lang]}</Text>
                <Text style={styles.exerciseCardBody} numberOfLines={3}>
                  {exercise.description[lang]}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.sectionHeading}>{dict.resources.quickExtras}</Text>
          <View style={styles.quickRow}>
            {quickExercises.map((exercise) => (
              <Pressable
                key={exercise.id}
                accessibilityRole="button"
                onPress={() => openExercise(exercise.id)}
                style={styles.quickCard}
              >
                <Text style={styles.quickTitle}>{exercise.title[lang]}</Text>
                <Text style={styles.quickBody} numberOfLines={2}>
                  {exercise.description[lang]}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.libraryRow}>
            <PrimaryButton
              label={dict.resources.openQuotes}
              icon="book-open"
              compact
              variant="warm"
              onPress={() => setLibraryTab('quotes')}
            />
            <PrimaryButton
              label={dict.resources.openPhrases}
              icon="message"
              compact
              variant="outline"
              onPress={() => setLibraryTab('phrases')}
            />
          </View>

          <WarmSurfaceCard>
            <Text style={styles.supportOverline}>{dict.navigation.therapists}</Text>
            <Text style={styles.hubSupportText}>{dict.resources.directContactNotice}</Text>
            <PrimaryButton
              label={dict.navigation.therapists}
              icon="user-round"
              compact
              variant="outline"
              onPress={() => setLibraryTab('therapists')}
            />
          </WarmSurfaceCard>
        </View>
      ) : null}

      {!activeExercise && libraryTab !== 'hub' ? (
        <View style={styles.backRow}>
          <PrimaryButton
            label={dict.common.back}
            icon="chevron-left"
            compact
            variant="warm"
            onPress={() => setLibraryTab('hub')}
          />
        </View>
      ) : null}

      {!activeExercise && libraryTab === 'quotes' ? (
        <View style={styles.stackGap}>
          {OFFLINE_MOTIVATIONAL_QUOTES.map((quote, index) => (
            <WarmSurfaceCard key={`quote-${String(index)}`}>
              <Text style={styles.supportOverline}>{dict.resources.quotesTab}</Text>
              <Text style={styles.quoteText}>“{quote[lang]}”</Text>
              <PrimaryButton
                label={dict.conversation.startCheckIn}
                icon="message"
                compact
                variant="outline"
                onPress={() => router.push('/(main)/conversation')}
              />
            </WarmSurfaceCard>
          ))}
        </View>
      ) : null}

      {!activeExercise && libraryTab === 'phrases' ? (
        <View style={styles.stackGap}>
          <NonClinicalBanner message={dict.resources.phraseNonClinicalNotice} />
          <SearchInputField
            value={phraseQuery}
            onChangeText={setPhraseQuery}
            placeholder={dict.resources.searchPhrases}
          />
          <View style={styles.filterWrapRow}>
            {PHRASE_CATEGORIES.map((cat) => (
              <Pressable
                key={cat}
                accessibilityRole="button"
                onPress={() => setPhraseCategory(cat)}
                style={[
                  styles.categoryPill,
                  phraseCategory === cat ? styles.categoryPillActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    phraseCategory === cat ? styles.categoryPillTextActive : null,
                  ]}
                >
                  {cat.toUpperCase()}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.resultCountText}>
            {matchingPhrases.length} / {KINYARWANDA_PHRASE_LIBRARY.length}
          </Text>
          {matchingPhrases.map((item) => (
            <OutlinedEditorialCard key={item.id}>
              <Text style={styles.phraseKinyarwandaHeading}>{item.kinyarwanda}</Text>
              <Text style={styles.phraseTranslationText}>
                EN: {item.translations.en} · FR: {item.translations.fr}
              </Text>
              <View style={styles.supportiveResponseBox}>
                <Text style={styles.supportiveResponseText}>{item.supportiveResponse[lang]}</Text>
              </View>
            </OutlinedEditorialCard>
          ))}
        </View>
      ) : null}

      {!activeExercise && libraryTab === 'therapists' ? (
        <View style={styles.stackGap}>
          <NonClinicalBanner message={dict.resources.directContactNotice} />
          <WarmSurfaceCard>
            <View style={styles.verificationHeaderRow}>
              <AppIcon name="shield-check" size={16} color={BRAND_PALETTE.sandMuted} />
              <Text style={styles.verificationTimestampText}>
                {dict.resources.lastUpdatedLabel}{' '}
                {formatLocalizedDate(store.therapistDirectory.getLastUpdatedIso(), lang)}
              </Text>
            </View>
            {isStaleVerification ? (
              <Text style={styles.staleWarningText}>{dict.resources.staleVerificationNotice}</Text>
            ) : null}
          </WarmSurfaceCard>
          <View style={styles.filterWrapRow}>
            {RWANDA_DISTRICTS.map((dist) => (
              <Pressable
                key={dist}
                accessibilityRole="button"
                onPress={() => setSelectedDistrict(dist)}
                style={[
                  styles.categoryPill,
                  selectedDistrict === dist ? styles.categoryPillActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    selectedDistrict === dist ? styles.categoryPillTextActive : null,
                  ]}
                >
                  {dist === 'all' ? dict.resources.allDistricts : dist}
                </Text>
              </Pressable>
            ))}
          </View>
          {matchingTherapists.map((therapist) => (
            <OutlinedEditorialCard key={therapist.id}>
              <Text style={styles.therapistName}>{therapist.fullName}</Text>
              <Text style={styles.therapistQualification}>{therapist.qualification}</Text>
              <Text style={styles.therapistFacility}>{therapist.facilityName}</Text>
              <PrimaryButton
                label={therapist.phoneNumber}
                icon="phone"
                compact
                variant="navy"
                onPress={() => {
                  void Linking.openURL(`tel:${therapist.phoneNumber}`);
                }}
              />
            </OutlinedEditorialCard>
          ))}
        </View>
      ) : null}

      <Emergency114ConfirmationModal
        visible={emergencyModalVisible}
        title={dict.emergency.confirmCallTitle}
        description={dict.emergency.confirmCallMessage}
        confirmLabel={dict.emergency.callNowConfirmAction}
        cancelLabel={dict.common.cancel}
        onConfirmCall={() => {
          void store.emergencyService.confirmAndOpenDialer(true, lang);
          setEmergencyModalVisible(false);
        }}
        onCancel={() => setEmergencyModalVisible(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hubStack: {
    gap: SPACING.md,
  },
  exerciseGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  exerciseCard: {
    width: '48%',
    flexGrow: 1,
    minWidth: '46%',
    minHeight: 168,
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(10, 37, 64, 0.08)',
    padding: SPACING.lg,
    gap: 6,
  },
  exerciseIconOrb: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: BRAND_PALETTE.sandMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  exerciseMeta: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.inkMuted,
  },
  exerciseCardTitle: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
  },
  exerciseCardBody: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.inkMuted,
  },
  sectionHeading: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.warmBeige,
    marginTop: SPACING.xs,
  },
  quickRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  quickCard: {
    flex: 1,
    minWidth: 0,
    backgroundColor: 'rgba(245, 240, 232, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 240, 232, 0.22)',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    gap: 6,
  },
  quickTitle: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.warmBeige,
  },
  quickBody: {
    ...TYPOGRAPHY_SCALE.caption,
    color: 'rgba(245, 240, 232, 0.62)',
  },
  libraryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  supportOverline: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.inkMuted,
  },
  hubSupportText: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.inkMuted,
    marginBottom: SPACING.xs,
  },
  backRow: {
    alignItems: 'flex-start',
  },
  stackGap: {
    gap: SPACING.md,
  },
  quoteText: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
  },
  filterWrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  categoryPill: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.pill,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  categoryPillActive: {
    backgroundColor: BRAND_PALETTE.deepNavy,
    borderColor: BRAND_PALETTE.deepNavy,
  },
  categoryPillText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontSize: 10,
    color: BRAND_PALETTE.deepNavy,
  },
  categoryPillTextActive: {
    color: BRAND_PALETTE.warmBeige,
  },
  resultCountText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.inkMuted,
  },
  phraseKinyarwandaHeading: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
  },
  phraseTranslationText: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.inkMuted,
  },
  supportiveResponseBox: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.xs,
  },
  supportiveResponseText: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
  },
  verificationHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  verificationTimestampText: {
    ...TYPOGRAPHY_SCALE.caption,
    fontFamily: FONT_FAMILIES.displaySemibold,
    color: BRAND_PALETTE.deepNavy,
  },
  staleWarningText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.sandMuted,
  },
  therapistName: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
  },
  therapistQualification: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.deepNavy,
  },
  therapistFacility: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.inkMuted,
    marginBottom: SPACING.xs,
  },
});
