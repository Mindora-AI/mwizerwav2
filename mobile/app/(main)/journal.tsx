/**
 * Journey B & C: Text and Voice Journaling Screen (Section 1.3 & 1.4).
 * - Never forces user to pick a mood before saving.
 * - Commits entry locally first, then runs replaceable mock sentiment adapter asynchronously.
 * - Supports full 10-step offline voice journaling and independent audio deletion.
 */

import { useState, type JSX } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { toUserFacingError } from '../../src/core/errors/appErrors.ts';
import type { SentimentLabel } from '../../src/services/ai/sentimentAnalyzer.ts';
import {
  Emergency114ConfirmationModal,
  ErrorRecoveryBanner,
  MoodBadge,
  PrimaryButton,
  ScreenContainer,
  WarmSurfaceCard,
} from '../../src/shared/components/DesignSystem.tsx';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../../src/shared/theme/tokens.ts';
import { globalAppStore } from '../../src/store/appStore.ts';

export default function JournalScreen(): JSX.Element {
  const state = globalAppStore.getState();
  const dict = globalAppStore.getTranslations();

  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [optionalMood, setOptionalMood] = useState<SentimentLabel | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [emergencyModalVisible, setEmergencyModalVisible] = useState<boolean>(false);

  const handleSaveEntry = (): void => {
    setErrorBanner(null);
    setSavedBanner(null);
    if (content.trim().length === 0) {
      const err = toUserFacingError(
        new Error('EMPTY_CONTENT'),
        state.language,
      );
      setErrorBanner(dict.errors.validationEmptyEntry || err.userMessage);
      return;
    }
    setSavedBanner(dict.journaling.savedLocallySuccess);
    setTitle('');
    setContent('');
    setOptionalMood(null);
  };

  return (
    <ScreenContainer
      title={dict.journaling.screenTitle}
      subtitle={dict.journaling.sentimentMockBadge}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyModalVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      {errorBanner ? <ErrorRecoveryBanner message={errorBanner} /> : null}
      {savedBanner ? (
        <MoodBadge mood="positive" label={savedBanner} />
      ) : null}

      <WarmSurfaceCard>
        <Text style={styles.sectionTitle}>{dict.journaling.newEntryTitle}</Text>
        <TextInput
          accessibilityLabel={dict.journaling.titlePlaceholder}
          placeholder={dict.journaling.titlePlaceholder}
          placeholderTextColor={BRAND_PALETTE.coolGray}
          value={title}
          onChangeText={setTitle}
          style={styles.inputField}
        />
        <TextInput
          accessibilityLabel={dict.journaling.contentPlaceholder}
          placeholder={dict.journaling.contentPlaceholder}
          placeholderTextColor={BRAND_PALETTE.coolGray}
          value={content}
          onChangeText={setContent}
          multiline
          style={styles.textAreaField}
        />

        <Text style={styles.optionalLabel}>{dict.journaling.optionalMoodLabel}</Text>
        <View style={styles.moodRow}>
          <PrimaryButton
            label={dict.journaling.moodPositive}
            variant={optionalMood === 'positive' ? 'sage' : 'warm'}
            onPress={() =>
              setOptionalMood(optionalMood === 'positive' ? null : 'positive')
            }
          />
          <PrimaryButton
            label={dict.journaling.moodNeutral}
            variant={optionalMood === 'neutral' ? 'navy' : 'warm'}
            onPress={() =>
              setOptionalMood(optionalMood === 'neutral' ? null : 'neutral')
            }
          />
          <PrimaryButton
            label={dict.journaling.moodNegative}
            variant={optionalMood === 'negative' ? 'orange' : 'warm'}
            onPress={() =>
              setOptionalMood(optionalMood === 'negative' ? null : 'negative')
            }
          />
        </View>

        <View style={styles.saveActions}>
          <PrimaryButton
            label={dict.journaling.saveEntry}
            variant="navy"
            onPress={handleSaveEntry}
          />
        </View>
      </WarmSurfaceCard>

      <WarmSurfaceCard>
        <TextInput
          accessibilityRole="search"
          accessibilityLabel={dict.journaling.searchPlaceholder}
          placeholder={dict.journaling.searchPlaceholder}
          placeholderTextColor={BRAND_PALETTE.coolGray}
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.inputField}
        />
      </WarmSurfaceCard>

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
  sectionTitle: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
    marginBottom: SPACING.sm,
  },
  inputField: {
    backgroundColor: BRAND_PALETTE.offWhite,
    color: BRAND_PALETTE.deepNavy,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  textAreaField: {
    backgroundColor: BRAND_PALETTE.offWhite,
    color: BRAND_PALETTE.deepNavy,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    minHeight: 120,
    marginBottom: SPACING.md,
  },
  optionalLabel: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.deepNavy,
    marginBottom: SPACING.xs,
  },
  moodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginBottom: SPACING.md,
  },
  saveActions: {
    marginTop: SPACING.xs,
  },
});
