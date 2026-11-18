/**
 * Wellness Exercises — breathing, grounding, quotes, phrases.
 * Therapists live under Community / Directory, not as the primary Wellness content.
 */

import { useEffect, useState, type JSX } from 'react';
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  KINYARWANDA_PHRASE_LIBRARY,
  searchPhraseLibrary,
  type EmotionalCategory,
} from '../../src/features/resources/kinyarwandaPhraseLibrary.ts';
import {
  GROUNDING_54321_STEPS,
  GUIDED_BREATHING_SEQUENCE,
  OFFLINE_MOTIVATIONAL_QUOTES,
} from '../../src/features/wellness-exercises/offlineWellnessService.ts';
import { formatLocalizedDate } from '../../src/localization/index.ts';
import {
  Emergency114ConfirmationModal,
  GlassFocalCard,
  NavyFeatureCard,
  NonClinicalBanner,
  OutlinedEditorialCard,
  PrimaryButton,
  ScreenContainer,
  SearchInputField,
  WarmSurfaceCard,
} from '../../src/shared/components/DesignSystem.tsx';
import { AppIcon, type MwizerwaIconName } from '../../src/shared/components/IconSystem.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  FONT_FAMILIES,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../../src/shared/theme/tokens.ts';

type ActiveResourceSection =
  | 'hub'
  | 'breathing'
  | 'grounding'
  | 'quotes'
  | 'phrases'
  | 'therapists';

function isResourceSection(value: string | undefined): value is Exclude<ActiveResourceSection, 'hub'> {
  return (
    value === 'breathing' ||
    value === 'grounding' ||
    value === 'quotes' ||
    value === 'phrases' ||
    value === 'therapists'
  );
}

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

export default function ResourcesAndDirectoryScreen(): JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{ section?: string | string[] }>();
  const { state, dict, store } = useAppStore();
  const lang = state.language;
  const requestedSection = Array.isArray(params.section) ? params.section[0] : params.section;

  const [activeTab, setActiveTab] = useState<ActiveResourceSection>(
    isResourceSection(requestedSection) ? requestedSection : 'hub',
  );

  useEffect(() => {
    if (isResourceSection(requestedSection)) {
      setActiveTab(requestedSection);
    }
  }, [requestedSection]);

  const [emergencyModalVisible, setEmergencyModalVisible] = useState<boolean>(false);
  const [breathingActive, setBreathingActive] = useState<boolean>(false);
  const [breathingPhaseIndex, setBreathingPhaseIndex] = useState<number>(0);
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState<number>(
    GUIDED_BREATHING_SEQUENCE[0]?.durationSeconds ?? 4,
  );
  const [completedCycles, setCompletedCycles] = useState<number>(0);
  const targetCycles = 6;
  const [groundingStepIndex, setGroundingStepIndex] = useState<number>(0);
  const [groundingCompleted, setGroundingCompleted] = useState<boolean>(false);
  const [phraseQuery, setPhraseQuery] = useState<string>('');
  const [phraseCategory, setPhraseCategory] = useState<'all' | EmotionalCategory>('all');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');

  useEffect(() => {
    if (!breathingActive) {
      return;
    }
    const timer = setInterval(() => {
      setPhaseSecondsLeft((prev) => {
        if (prev > 1) {
          return prev - 1;
        }
        const nextPhaseIdx = (breathingPhaseIndex + 1) % GUIDED_BREATHING_SEQUENCE.length;
        setBreathingPhaseIndex(nextPhaseIdx);
        if (nextPhaseIdx === 0) {
          setCompletedCycles((c) => {
            const nextCycle = c + 1;
            if (nextCycle >= targetCycles) {
              setBreathingActive(false);
            }
            return nextCycle;
          });
        }
        return GUIDED_BREATHING_SEQUENCE[nextPhaseIdx]?.durationSeconds ?? 4;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [breathingActive, breathingPhaseIndex]);

  const currentBreathingStep =
    GUIDED_BREATHING_SEQUENCE[breathingPhaseIndex] ?? GUIDED_BREATHING_SEQUENCE[0];
  const currentGroundingStep =
    GROUNDING_54321_STEPS[groundingStepIndex] ?? GROUNDING_54321_STEPS[0];
  const matchingPhrases = searchPhraseLibrary({
    query: phraseQuery,
    category: phraseCategory === 'all' ? undefined : phraseCategory,
  });
  const matchingTherapists = store.therapistDirectory.listTherapists({
    district: selectedDistrict === 'all' ? undefined : selectedDistrict,
  });
  const isStaleVerification = store.therapistDirectory.isVerificationStale();

  const orbScaleDiameter =
    currentBreathingStep.phase === 'inhale'
      ? 164
      : currentBreathingStep.phase === 'hold'
        ? 176
        : 128;

  const exerciseCards: ReadonlyArray<{
    readonly id: Exclude<ActiveResourceSection, 'hub' | 'therapists'>;
    readonly icon: MwizerwaIconName;
    readonly title: string;
    readonly body: string;
  }> = [
    {
      id: 'breathing',
      icon: 'wind',
      title: dict.resources.breathingTab,
      body: dict.resources.breathingCardBody,
    },
    {
      id: 'grounding',
      icon: 'sparkles',
      title: dict.resources.groundingTab,
      body: dict.resources.groundingCardBody,
    },
    {
      id: 'quotes',
      icon: 'book-open',
      title: dict.resources.quotesTab,
      body: dict.resources.quotesCardBody,
    },
    {
      id: 'phrases',
      icon: 'message',
      title: dict.resources.phraseLibraryTab,
      body: dict.resources.phrasesCardBody,
    },
  ];

  return (
    <ScreenContainer
      overline={dict.resources.exercisesOverline}
      title={dict.resources.screenTitle}
      subtitle={dict.common.nonClinicalBadge}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyModalVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      {activeTab !== 'hub' ? (
        <View style={styles.backRow}>
          <PrimaryButton
            label={dict.common.back}
            icon="chevron-left"
            compact
            variant="warm"
            onPress={() => setActiveTab(activeTab === 'therapists' ? 'hub' : 'hub')}
          />
        </View>
      ) : null}

      {activeTab === 'hub' ? (
        <View style={styles.hubStack}>
          <View style={styles.exerciseGrid}>
            {exerciseCards.map((card) => (
              <Pressable
                key={card.id}
                accessibilityRole="button"
                onPress={() => setActiveTab(card.id)}
                style={styles.exerciseCard}
              >
                <View style={styles.exerciseIconOrb}>
                  <AppIcon name={card.icon} size={20} color={BRAND_PALETTE.deepNavy} />
                </View>
                <Text style={styles.exerciseCardTitle}>{card.title}</Text>
                <Text style={styles.exerciseCardBody} numberOfLines={3}>
                  {card.body}
                </Text>
              </Pressable>
            ))}
          </View>

          <WarmSurfaceCard>
            <Text style={styles.sectionOverline}>{dict.navigation.therapists}</Text>
            <Text style={styles.hubSupportText}>{dict.resources.directContactNotice}</Text>
            <PrimaryButton
              label={dict.navigation.therapists}
              icon="user-round"
              compact
              variant="outline"
              onPress={() => setActiveTab('therapists')}
            />
          </WarmSurfaceCard>
        </View>
      ) : null}

      {activeTab === 'breathing' ? (
        <NavyFeatureCard>
          <View style={styles.breathingTopRow}>
            <Text style={styles.breathingOverline}>{dict.resources.breathingTab}</Text>
            <Text style={styles.cycleBadge}>
              {Math.min(completedCycles + 1, targetCycles)} / {targetCycles}
            </Text>
          </View>

          <View style={styles.breathingStage}>
            <View style={styles.outerBreathingHalo} />
            <View
              style={[
                styles.innerBreathingOrb,
                {
                  width: orbScaleDiameter,
                  height: orbScaleDiameter,
                  borderRadius: orbScaleDiameter / 2,
                },
              ]}
            >
              <Text style={styles.phaseTimerNumber}>{phaseSecondsLeft}s</Text>
              <Text style={styles.phaseTitleLabel}>
                {currentBreathingStep.phase.toUpperCase()}
              </Text>
            </View>
          </View>

          <Text accessibilityLiveRegion="polite" style={styles.breathingInstructionText}>
            {currentBreathingStep.instruction[lang]}
          </Text>

          {completedCycles >= targetCycles ? (
            <View style={styles.completionBox}>
              <Text style={styles.completionText}>{dict.resources.breathingCardBody}</Text>
            </View>
          ) : null}

          <View style={styles.breathingControlsRow}>
            <PrimaryButton
              label={breathingActive ? dict.resources.pauseSession : dict.resources.startBreathing}
              icon={breathingActive ? 'pause' : 'play'}
              variant="sage"
              onPress={() => {
                if (completedCycles >= targetCycles) {
                  setCompletedCycles(0);
                }
                setBreathingActive(!breathingActive);
              }}
            />
            <PrimaryButton
              label={dict.resources.reset}
              compact
              variant="warm"
              onPress={() => {
                setBreathingActive(false);
                setBreathingPhaseIndex(0);
                setPhaseSecondsLeft(GUIDED_BREATHING_SEQUENCE[0]?.durationSeconds ?? 4);
                setCompletedCycles(0);
              }}
            />
          </View>
        </NavyFeatureCard>
      ) : null}

      {activeTab === 'grounding' ? (
        <GlassFocalCard>
          <View style={styles.groundingHeaderRow}>
            <Text style={styles.sectionOverline}>{dict.resources.groundingTab}</Text>
            <Text style={styles.groundingStepCounter}>
              {groundingStepIndex + 1} / {GROUNDING_54321_STEPS.length}
            </Text>
          </View>

          <View style={styles.groundingProgressTrack}>
            {GROUNDING_54321_STEPS.map((st, idx) => (
              <View
                key={String(st.count)}
                style={[
                  styles.groundingProgressSegment,
                  idx <= groundingStepIndex || groundingCompleted
                    ? styles.groundingProgressSegmentFilled
                    : null,
                ]}
              />
            ))}
          </View>

          {groundingCompleted ? (
            <View style={styles.groundingCompletedCard}>
              <View style={styles.groundingCountCircle}>
                <AppIcon name="check" size={26} color={BRAND_PALETTE.warmBeige} />
              </View>
              <Text style={styles.groundingPromptText}>{dict.resources.groundingCardBody}</Text>
              <PrimaryButton
                label={dict.resources.startAgain}
                variant="navy"
                onPress={() => {
                  setGroundingStepIndex(0);
                  setGroundingCompleted(false);
                }}
              />
            </View>
          ) : (
            <View style={styles.groundingCompletedCard}>
              <View style={styles.groundingCountCircle}>
                <Text style={styles.groundingCountNumber}>{currentGroundingStep.count}</Text>
              </View>
              <Text style={styles.groundingSenseTag}>
                {currentGroundingStep.senseKey.toUpperCase()}
              </Text>
              <Text style={styles.groundingPromptText}>{currentGroundingStep.prompt[lang]}</Text>

              <View style={styles.groundingActionsRow}>
                {groundingStepIndex > 0 ? (
                  <PrimaryButton
                    label={dict.common.back}
                    icon="chevron-left"
                    compact
                    variant="warm"
                    onPress={() => setGroundingStepIndex(groundingStepIndex - 1)}
                  />
                ) : null}
                <PrimaryButton
                  label={
                    groundingStepIndex < GROUNDING_54321_STEPS.length - 1
                      ? dict.common.continueAction
                      : dict.common.confirm
                  }
                  icon="chevron-right"
                  variant="navy"
                  onPress={() => {
                    if (groundingStepIndex < GROUNDING_54321_STEPS.length - 1) {
                      setGroundingStepIndex(groundingStepIndex + 1);
                    } else {
                      setGroundingCompleted(true);
                    }
                  }}
                />
              </View>
            </View>
          )}
        </GlassFocalCard>
      ) : null}

      {activeTab === 'quotes' ? (
        <View style={styles.stackGap}>
          {OFFLINE_MOTIVATIONAL_QUOTES.map((quote, index) => (
            <WarmSurfaceCard key={`quote-${String(index)}`}>
              <Text style={styles.sectionOverline}>{dict.resources.quotesTab}</Text>
              <Text style={styles.groundingPromptText}>“{quote[lang]}”</Text>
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

      {activeTab === 'phrases' ? (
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
              <View style={styles.phraseTopRow}>
                <View style={styles.phraseCategoryBadge}>
                  <Text style={styles.phraseCategoryBadgeText}>{item.category.toUpperCase()}</Text>
                </View>
                <Text style={styles.phraseCodeText}>{item.id.toUpperCase()}</Text>
              </View>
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

      {activeTab === 'therapists' ? (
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
              <View style={styles.therapistHeaderRow}>
                <View style={styles.therapistLocationPill}>
                  <Text style={styles.therapistLocationText}>
                    {therapist.district.toUpperCase()} · {therapist.province}
                  </Text>
                </View>
                <View style={styles.verifiedTag}>
                  <AppIcon name="shield-check" size={12} color={BRAND_PALETTE.deepNavy} />
                </View>
              </View>
              <Text style={styles.therapistName}>{therapist.fullName}</Text>
              <Text style={styles.therapistQualification}>{therapist.qualification}</Text>
              <Text style={styles.therapistFacility}>{therapist.facilityName}</Text>
              <View style={styles.languagesRow}>
                {therapist.languagesSpoken.map((sp) => (
                  <View key={sp} style={styles.langBadge}>
                    <Text style={styles.langBadgeText}>
                      {sp === 'rw' ? 'Kinyarwanda' : sp === 'en' ? 'English' : 'Français'}
                    </Text>
                  </View>
                ))}
              </View>
              <View style={styles.therapistContactRow}>
                <PrimaryButton
                  label={therapist.phoneNumber}
                  icon="phone"
                  compact
                  variant="navy"
                  onPress={() => {
                    void Linking.openURL(`tel:${therapist.phoneNumber}`);
                  }}
                />
              </View>
            </OutlinedEditorialCard>
          ))}
          <WarmSurfaceCard>
            <PrimaryButton
              label={dict.community.screenTitle}
              icon="users"
              compact
              variant="outline"
              onPress={() => router.push('/(main)/community')}
            />
          </WarmSurfaceCard>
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
  backRow: {
    alignItems: 'flex-start',
  },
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
    minHeight: 148,
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: 'rgba(10, 37, 64, 0.08)',
    padding: SPACING.lg,
    gap: SPACING.sm,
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
  exerciseCardTitle: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
  },
  exerciseCardBody: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.inkMuted,
  },
  hubSupportText: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.inkMuted,
    marginBottom: SPACING.xs,
  },
  breathingTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breathingOverline: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.sandMuted,
  },
  cycleBadge: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.warmBeige,
  },
  breathingStage: {
    height: 224,
    justifyContent: 'center',
    alignItems: 'center',
  },
  outerBreathingHalo: {
    width: 204,
    height: 204,
    borderRadius: 102,
    borderWidth: 1,
    borderColor: 'rgba(230, 221, 210, 0.25)',
    position: 'absolute',
  },
  innerBreathingOrb: {
    backgroundColor: BRAND_PALETTE.sandMuted,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  phaseTimerNumber: {
    ...TYPOGRAPHY_SCALE.display,
    color: BRAND_PALETTE.deepNavy,
  },
  phaseTitleLabel: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
    letterSpacing: 1.4,
  },
  breathingInstructionText: {
    ...TYPOGRAPHY_SCALE.bodyLarge,
    color: BRAND_PALETTE.warmBeige,
    textAlign: 'center',
  },
  completionBox: {
    backgroundColor: 'rgba(245, 240, 232, 0.14)',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  completionText: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.warmBeige,
    textAlign: 'center',
  },
  breathingControlsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  groundingHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionOverline: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.inkMuted,
  },
  groundingStepCounter: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.inkMuted,
  },
  groundingProgressTrack: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: SPACING.xs,
  },
  groundingProgressSegment: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: BRAND_PALETTE.sandMuted,
  },
  groundingProgressSegmentFilled: {
    backgroundColor: BRAND_PALETTE.deepNavy,
  },
  groundingCompletedCard: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    gap: SPACING.md,
  },
  groundingCountCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: BRAND_PALETTE.deepNavy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  groundingCountNumber: {
    ...TYPOGRAPHY_SCALE.largeHeading,
    color: BRAND_PALETTE.warmBeige,
  },
  groundingSenseTag: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.inkMuted,
    letterSpacing: 1.3,
  },
  groundingPromptText: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
    textAlign: 'center',
  },
  groundingActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  stackGap: {
    gap: SPACING.md,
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
  },
  categoryPillActive: {
    backgroundColor: BRAND_PALETTE.deepNavy,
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
  phraseTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  phraseCategoryBadge: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.pill,
  },
  phraseCategoryBadgeText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontSize: 9,
    color: BRAND_PALETTE.deepNavy,
  },
  phraseCodeText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontSize: 10,
    color: BRAND_PALETTE.inkMuted,
  },
  phraseKinyarwandaHeading: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
    marginTop: 2,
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
  therapistHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  therapistLocationPill: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.pill,
  },
  therapistLocationText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontSize: 10,
    color: BRAND_PALETTE.deepNavy,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: BRAND_PALETTE.sandMuted,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.pill,
  },
  therapistName: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
    marginTop: 4,
  },
  therapistQualification: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.deepNavy,
  },
  therapistFacility: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.inkMuted,
  },
  languagesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 4,
  },
  langBadge: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.sm,
  },
  langBadgeText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontSize: 10,
    color: BRAND_PALETTE.deepNavy,
  },
  therapistContactRow: {
    marginTop: SPACING.xs,
    alignItems: 'flex-start',
  },
});
