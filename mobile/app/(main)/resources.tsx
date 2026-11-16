/**
 * Mwizerwa AI — Immersive Wellness Studio, 52 Kinyarwanda Phrases & Verified Rwanda Directory (Section 8).
 *
 * Implements:
 * 1. Immersive 4-4-6 Breathing Exercise (central concentric orb, live countdown, cycle progress, completion state)
 * 2. Step-by-Step Guided 5-4-3-2-1 Sensory Grounding Sequence
 * 3. Searchable & Category-Filterable 52 Kinyarwanda Emotional Phrase Library
 * 4. District-Filterable Verified Rwanda Mental Health Professional Directory with direct call action
 */

import { useEffect, useState, type JSX } from 'react';
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  KINYARWANDA_PHRASE_LIBRARY,
  searchPhraseLibrary,
  type EmotionalCategory,
} from '../../src/features/resources/kinyarwandaPhraseLibrary.ts';
import {
  GROUNDING_54321_STEPS,
  GUIDED_BREATHING_SEQUENCE,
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
import { AppIcon } from '../../src/shared/components/IconSystem.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../../src/shared/theme/tokens.ts';

type ActiveResourceSection = 'breathing' | 'grounding' | 'phrases' | 'therapists';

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
  const { state, dict, store } = useAppStore();
  const lang = state.language;

  const [activeTab, setActiveTab] = useState<ActiveResourceSection>('breathing');
  const [emergencyModalVisible, setEmergencyModalVisible] = useState<boolean>(false);

  // Breathing Exercise state
  const [breathingActive, setBreathingActive] = useState<boolean>(false);
  const [breathingPhaseIndex, setBreathingPhaseIndex] = useState<number>(0);
  const [phaseSecondsLeft, setPhaseSecondsLeft] = useState<number>(
    GUIDED_BREATHING_SEQUENCE[0]?.durationSeconds ?? 4,
  );
  const [completedCycles, setCompletedCycles] = useState<number>(0);
  const targetCycles = 6;

  // Grounding 5-4-3-2-1 state
  const [groundingStepIndex, setGroundingStepIndex] = useState<number>(0);
  const [groundingCompleted, setGroundingCompleted] = useState<boolean>(false);

  // Phrase Library state
  const [phraseQuery, setPhraseQuery] = useState<string>('');
  const [phraseCategory, setPhraseCategory] = useState<'all' | EmotionalCategory>('all');

  // Therapist Directory state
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

  return (
    <ScreenContainer
      overline="OFFLINE WELLNESS & RWANDA DIRECTORY"
      title={dict.resources.screenTitle}
      subtitle={`${KINYARWANDA_PHRASE_LIBRARY.length} Kinyarwanda Phrases • ${matchingTherapists.length} Verified Providers`}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyModalVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      {/* Top Section Navigation Pills */}
      <View style={styles.sectionTabBar}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setActiveTab('breathing')}
          style={[
            styles.tabPill,
            activeTab === 'breathing' ? styles.tabPillActive : null,
          ]}
        >
          <AppIcon
            name="wind"
            size={14}
            color={
              activeTab === 'breathing'
                ? BRAND_PALETTE.offWhite
                : BRAND_PALETTE.deepNavy
            }
          />
          <Text
            style={[
              styles.tabPillText,
              activeTab === 'breathing' ? styles.tabPillTextActive : null,
            ]}
          >
            {dict.resources.breathingTab}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => setActiveTab('grounding')}
          style={[
            styles.tabPill,
            activeTab === 'grounding' ? styles.tabPillActive : null,
          ]}
        >
          <AppIcon
            name="sparkles"
            size={14}
            color={
              activeTab === 'grounding'
                ? BRAND_PALETTE.offWhite
                : BRAND_PALETTE.deepNavy
            }
          />
          <Text
            style={[
              styles.tabPillText,
              activeTab === 'grounding' ? styles.tabPillTextActive : null,
            ]}
          >
            5-4-3-2-1
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => setActiveTab('phrases')}
          style={[
            styles.tabPill,
            activeTab === 'phrases' ? styles.tabPillActive : null,
          ]}
        >
          <AppIcon
            name="book-open"
            size={14}
            color={
              activeTab === 'phrases'
                ? BRAND_PALETTE.offWhite
                : BRAND_PALETTE.deepNavy
            }
          />
          <Text
            style={[
              styles.tabPillText,
              activeTab === 'phrases' ? styles.tabPillTextActive : null,
            ]}
          >
            Phrases (52)
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => setActiveTab('therapists')}
          style={[
            styles.tabPill,
            activeTab === 'therapists' ? styles.tabPillActive : null,
          ]}
        >
          <AppIcon
            name="user-round"
            size={14}
            color={
              activeTab === 'therapists'
                ? BRAND_PALETTE.offWhite
                : BRAND_PALETTE.deepNavy
            }
          />
          <Text
            style={[
              styles.tabPillText,
              activeTab === 'therapists' ? styles.tabPillTextActive : null,
            ]}
          >
            {dict.navigation.therapists}
          </Text>
        </Pressable>
      </View>

      {/* 1. Immersive 4-4-6 Breathing Exercise Studio */}
      {activeTab === 'breathing' ? (
        <NavyFeatureCard>
          <View style={styles.breathingTopRow}>
            <Text style={styles.breathingOverline}>4-4-6 RHYTHM STUDIO</Text>
            <Text style={styles.cycleBadge}>
              Cycle {Math.min(completedCycles + 1, targetCycles)} of {targetCycles}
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

          <Text
            accessibilityLiveRegion="polite"
            style={styles.breathingInstructionText}
          >
            {currentBreathingStep.instruction[lang]}
          </Text>

          {completedCycles >= targetCycles ? (
            <View style={styles.completionBox}>
              <Text style={styles.completionText}>
                Session completed. Take a quiet moment to notice how your body feels.
              </Text>
            </View>
          ) : null}

          <View style={styles.breathingControlsRow}>
            <PrimaryButton
              label={breathingActive ? 'Pause Session' : 'Start Breathing'}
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
              label="Reset"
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

      {/* 2. Guided 5-4-3-2-1 Sensory Grounding Sequence */}
      {activeTab === 'grounding' ? (
        <GlassFocalCard>
          <View style={styles.groundingHeaderRow}>
            <Text style={styles.sectionOverline}>SENSORY GROUNDING</Text>
            <Text style={styles.groundingStepCounter}>
              Step {groundingStepIndex + 1} of {GROUNDING_54321_STEPS.length}
            </Text>
          </View>

          {/* Progress Bar */}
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
                <AppIcon name="check" size={26} color={BRAND_PALETTE.offWhite} />
              </View>
              <Text style={styles.groundingPromptText}>
                5-4-3-2-1 Grounding Sequence Completed
              </Text>
              <PrimaryButton
                label="Start Again"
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
                <Text style={styles.groundingCountNumber}>
                  {currentGroundingStep.count}
                </Text>
              </View>
              <Text style={styles.groundingSenseTag}>
                {currentGroundingStep.senseKey.toUpperCase()}
              </Text>
              <Text style={styles.groundingPromptText}>
                {currentGroundingStep.prompt[lang]}
              </Text>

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

      {/* 3. Searchable & Categorized 52 Kinyarwanda Emotional Phrase Library */}
      {activeTab === 'phrases' ? (
        <View style={styles.stackGap}>
          <NonClinicalBanner message={dict.resources.phraseNonClinicalNotice} />

          <SearchInputField
            value={phraseQuery}
            onChangeText={setPhraseQuery}
            placeholder="Shakisha imvugo y’Ikinyarwanda / Search phrase..."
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
            Showing {matchingPhrases.length} of {KINYARWANDA_PHRASE_LIBRARY.length} expressions
          </Text>

          {matchingPhrases.map((item) => (
            <OutlinedEditorialCard key={item.id}>
              <View style={styles.phraseTopRow}>
                <View style={styles.phraseCategoryBadge}>
                  <Text style={styles.phraseCategoryBadgeText}>
                    {item.category.toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.phraseCodeText}>{item.id.toUpperCase()}</Text>
              </View>

              <Text style={styles.phraseKinyarwandaHeading}>{item.kinyarwanda}</Text>
              <Text style={styles.phraseTranslationText}>
                EN: {item.translations.en} • FR: {item.translations.fr}
              </Text>

              <View style={styles.supportiveResponseBox}>
                <Text style={styles.supportiveResponseText}>
                  {item.supportiveResponse[lang]}
                </Text>
              </View>
            </OutlinedEditorialCard>
          ))}
        </View>
      ) : null}

      {/* 4. Verified Rwanda Mental Health Professional Directory */}
      {activeTab === 'therapists' ? (
        <View style={styles.stackGap}>
          <NonClinicalBanner message={dict.resources.directContactNotice} />

          <WarmSurfaceCard>
            <View style={styles.verificationHeaderRow}>
              <AppIcon name="shield-check" size={16} color={BRAND_PALETTE.sageGreen} />
              <Text style={styles.verificationTimestampText}>
                {dict.resources.lastUpdatedLabel}{' '}
                {formatLocalizedDate(store.therapistDirectory.getLastUpdatedIso(), lang)}
              </Text>
            </View>
            {isStaleVerification ? (
              <Text style={styles.staleWarningText}>
                {dict.resources.staleVerificationNotice}
              </Text>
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
                  {dist === 'all' ? 'All Districts' : dist}
                </Text>
              </Pressable>
            ))}
          </View>

          {matchingTherapists.map((therapist) => (
            <OutlinedEditorialCard key={therapist.id}>
              <View style={styles.therapistHeaderRow}>
                <View style={styles.therapistLocationPill}>
                  <Text style={styles.therapistLocationText}>
                    {therapist.district.toUpperCase()} • {therapist.province}
                  </Text>
                </View>
                <View style={styles.verifiedTag}>
                  <AppIcon name="shield-check" size={12} color={BRAND_PALETTE.deepNavy} />
                  <Text style={styles.verifiedTagText}>VERIFIED</Text>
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
                  label={`Call ${therapist.phoneNumber}`}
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
  sectionTabBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: BRAND_PALETTE.warmBeige,
    paddingHorizontal: SPACING.md,
    paddingVertical: 9,
    borderRadius: BORDER_RADIUS.pill,
  },
  tabPillActive: {
    backgroundColor: BRAND_PALETTE.deepNavy,
  },
  tabPillText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
  },
  tabPillTextActive: {
    color: BRAND_PALETTE.offWhite,
  },
  breathingTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breathingOverline: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.sageGreen,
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
    backgroundColor: BRAND_PALETTE.sageGreen,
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
    color: BRAND_PALETTE.offWhite,
    textAlign: 'center',
  },
  completionBox: {
    backgroundColor: 'rgba(107, 175, 123, 0.2)',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  completionText: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.offWhite,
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
    color: BRAND_PALETTE.coolGray,
  },
  groundingStepCounter: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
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
    backgroundColor: BRAND_PALETTE.warmBeige,
  },
  groundingProgressSegmentFilled: {
    backgroundColor: BRAND_PALETTE.sageGreen,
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
    color: BRAND_PALETTE.offWhite,
  },
  groundingSenseTag: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.sageGreen,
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
    color: BRAND_PALETTE.offWhite,
  },
  resultCountText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.coolGray,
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
    color: BRAND_PALETTE.coolGray,
  },
  phraseKinyarwandaHeading: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
    marginTop: 2,
  },
  phraseTranslationText: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.coolGray,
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
    color: BRAND_PALETTE.deepNavy,
    fontWeight: '600',
  },
  staleWarningText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.softOrange,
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
    backgroundColor: BRAND_PALETTE.sageGreen,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.pill,
  },
  verifiedTagText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontSize: 9,
    color: BRAND_PALETTE.deepNavy,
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
    color: BRAND_PALETTE.coolGray,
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
