/**
 * Offline Resources, 52 Kinyarwanda Phrases, Guided Exercises, and Verified Therapist Directory (Section 1.9, 1.10, 1.12).
 */

import { useState, type JSX } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { KINYARWANDA_PHRASE_LIBRARY } from '../../src/features/resources/kinyarwandaPhraseLibrary.ts';
import { PRELOADED_RWANDA_THERAPISTS } from '../../src/features/therapist-directory/therapistDirectoryService.ts';
import {
  GROUNDING_54321_STEPS,
  GUIDED_BREATHING_SEQUENCE,
} from '../../src/features/wellness-exercises/offlineWellnessService.ts';
import {
  Emergency114ConfirmationModal,
  NonClinicalBanner,
  PrimaryButton,
  ScreenContainer,
  WarmSurfaceCard,
} from '../../src/shared/components/DesignSystem.tsx';
import { BRAND_PALETTE, SPACING, TYPOGRAPHY_SCALE } from '../../src/shared/theme/tokens.ts';
import { globalAppStore } from '../../src/store/appStore.ts';

type ActiveResourceTab = 'phrases' | 'breathing' | 'grounding' | 'therapists';

export default function ResourcesAndDirectoryScreen(): JSX.Element {
  const state = globalAppStore.getState();
  const dict = globalAppStore.getTranslations();
  const [activeTab, setActiveTab] = useState<ActiveResourceTab>('phrases');
  const [emergencyModalVisible, setEmergencyModalVisible] = useState<boolean>(false);

  return (
    <ScreenContainer
      title={dict.resources.screenTitle}
      subtitle={`${KINYARWANDA_PHRASE_LIBRARY.length} Kinyarwanda Phrases • ${PRELOADED_RWANDA_THERAPISTS.length} Verified Rwandan Providers`}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyModalVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      <View style={styles.tabRow}>
        <PrimaryButton
          label={dict.resources.phraseLibraryTab}
          variant={activeTab === 'phrases' ? 'navy' : 'warm'}
          onPress={() => setActiveTab('phrases')}
        />
        <PrimaryButton
          label={dict.resources.breathingTab}
          variant={activeTab === 'breathing' ? 'sage' : 'warm'}
          onPress={() => setActiveTab('breathing')}
        />
        <PrimaryButton
          label={dict.resources.groundingTab}
          variant={activeTab === 'grounding' ? 'sage' : 'warm'}
          onPress={() => setActiveTab('grounding')}
        />
        <PrimaryButton
          label={dict.navigation.therapists}
          variant={activeTab === 'therapists' ? 'navy' : 'warm'}
          onPress={() => setActiveTab('therapists')}
        />
      </View>

      {activeTab === 'phrases' ? (
        <View style={styles.listGap}>
          <NonClinicalBanner message={dict.resources.phraseNonClinicalNotice} />
          {KINYARWANDA_PHRASE_LIBRARY.slice(0, 10).map((item) => (
            <WarmSurfaceCard key={item.id}>
              <Text style={styles.itemTitle}>{item.kinyarwanda}</Text>
              <Text style={styles.itemSubtitle}>{item.translations[state.language]}</Text>
              <Text style={styles.itemResponse}>{item.supportiveResponse[state.language]}</Text>
            </WarmSurfaceCard>
          ))}
        </View>
      ) : null}

      {activeTab === 'breathing' ? (
        <View style={styles.listGap}>
          {GUIDED_BREATHING_SEQUENCE.map((step) => (
            <WarmSurfaceCard key={step.phase}>
              <Text style={styles.itemTitle}>{step.instruction[state.language]}</Text>
            </WarmSurfaceCard>
          ))}
        </View>
      ) : null}

      {activeTab === 'grounding' ? (
        <View style={styles.listGap}>
          {GROUNDING_54321_STEPS.map((step) => (
            <WarmSurfaceCard key={String(step.count)}>
              <Text style={styles.itemTitle}>
                {step.count} — {step.prompt[state.language]}
              </Text>
            </WarmSurfaceCard>
          ))}
        </View>
      ) : null}

      {activeTab === 'therapists' ? (
        <View style={styles.listGap}>
          <NonClinicalBanner message={dict.resources.directContactNotice} />
          {PRELOADED_RWANDA_THERAPISTS.map((therapist) => (
            <WarmSurfaceCard key={therapist.id}>
              <Text style={styles.itemTitle}>{therapist.fullName}</Text>
              <Text style={styles.itemSubtitle}>
                {therapist.district}, {therapist.province} • {therapist.phoneNumber}
              </Text>
              <Text style={styles.itemResponse}>
                Languages: {therapist.languagesSpoken.join(', ').toUpperCase()}
              </Text>
            </WarmSurfaceCard>
          ))}
        </View>
      ) : null}

      <Emergency114ConfirmationModal
        visible={emergencyModalVisible}
        title={dict.emergency.confirmCallTitle}
        description={dict.emergency.confirmCallMessage}
        confirmLabel={dict.emergency.callNowConfirmAction}
        cancelLabel={dict.common.cancel}
        onConfirmCall={() => setEmergencyModalVisible(false)}
        onCancel={() => setEmergencyModalVisible(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  tabRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  listGap: {
    gap: SPACING.sm,
  },
  itemTitle: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
  },
  itemSubtitle: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.coolGray,
    marginTop: SPACING.xs,
  },
  itemResponse: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
    marginTop: SPACING.sm,
  },
});
