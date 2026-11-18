/**
 * Settings / Profile — language, biometrics, privacy, local data.
 */

import { useState, type JSX } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import type { SupportedLanguage } from '../../src/localization/types.ts';
import {
  Emergency114ConfirmationModal,
  GlassFocalCard,
  MoodBadge,
  NavyFeatureCard,
  NonClinicalBanner,
  OutlinedEditorialCard,
  PrimaryButton,
  ScreenContainer,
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

export default function SettingsScreen(): JSX.Element {
  const router = useRouter();
  const { state, dict, store } = useAppStore();
  const [confirmWipeVisible, setConfirmWipeVisible] = useState<boolean>(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [emergencyModalVisible, setEmergencyModalVisible] = useState<boolean>(false);

  const profileSubtitle = dict.settings.profileSubtitle.replace(
    '{count}',
    String(state.entries.length),
  );

  return (
    <ScreenContainer
      overline={dict.settings.overline}
      title={dict.navigation.settings}
      subtitle={dict.onboarding.privacyProtectionTitle}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyModalVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      {feedbackToast ? <MoodBadge mood="positive" label={feedbackToast} /> : null}

      <NavyFeatureCard>
        <View style={styles.profileBadgeRow}>
          <View style={styles.avatarOrb}>
            <AppIcon name="shield-check" size={22} color={BRAND_PALETTE.deepNavy} />
          </View>
          <View style={styles.profileTextCol}>
            <Text style={styles.profileTitle}>{dict.settings.profileTitle}</Text>
            <Text style={styles.profileSubtitle}>{profileSubtitle}</Text>
          </View>
        </View>
      </NavyFeatureCard>

      <WarmSurfaceCard>
        <View style={styles.iconTitleRow}>
          <AppIcon name="globe" size={17} color={BRAND_PALETTE.deepNavy} />
          <Text style={styles.cardHeading}>{dict.onboarding.selectLanguagePrompt}</Text>
        </View>

        <View style={styles.langRow}>
          {(
            [
              { code: 'rw' as SupportedLanguage, label: 'Ikinyarwanda' },
              { code: 'en' as SupportedLanguage, label: 'English' },
              { code: 'fr' as SupportedLanguage, label: 'Français' },
            ] as const
          ).map((item) => {
            const isSelected = state.language === item.code;
            return (
              <Pressable
                key={item.code}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => store.setLanguage(item.code)}
                style={[styles.langTile, isSelected ? styles.langTileActive : null]}
              >
                <Text
                  style={[
                    styles.langTileText,
                    isSelected ? styles.langTileTextActive : null,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </WarmSurfaceCard>

      <OutlinedEditorialCard>
        <View style={styles.iconTitleRow}>
          <AppIcon name="lock" size={17} color={BRAND_PALETTE.deepNavy} />
          <Text style={styles.cardHeading}>{dict.settings.securityTitle}</Text>
        </View>
        <Text style={styles.bodyText}>{dict.onboarding.setupBiometricsPrompt}</Text>

        <View style={styles.settingControlRow}>
          <Text style={styles.settingLabel}>{dict.settings.biometricLock}</Text>
          <PrimaryButton
            label={state.biometricEnabled ? dict.settings.enabled : dict.settings.disabled}
            icon="lock"
            compact
            variant={state.biometricEnabled ? 'sage' : 'warm'}
            onPress={() => store.setBiometricEnabled(!state.biometricEnabled)}
          />
        </View>

        <Text style={styles.settingSubLabel}>{dict.settings.autoLock}</Text>
        <View style={styles.timeoutRow}>
          {([60, 120, 300] as const).map((sec) => {
            const active = state.inactivityTimeoutSeconds === sec;
            return (
              <Pressable
                key={String(sec)}
                accessibilityRole="button"
                onPress={() => store.setInactivityTimeoutSeconds(sec)}
                style={[styles.timeoutChip, active ? styles.timeoutChipActive : null]}
              >
                <Text
                  style={[
                    styles.timeoutChipText,
                    active ? styles.timeoutChipTextActive : null,
                  ]}
                >
                  {sec / 60} min
                </Text>
              </Pressable>
            );
          })}
        </View>

        <PrimaryButton
          label={dict.settings.lockNow}
          icon="lock"
          compact
          variant="navy"
          onPress={() => {
            store.setSessionLocked(true);
            router.replace('/authentication/lock');
          }}
        />
      </OutlinedEditorialCard>

      <GlassFocalCard>
        <View style={styles.iconTitleRow}>
          <AppIcon name="shield-check" size={17} color={BRAND_PALETTE.deepNavy} />
          <Text style={styles.cardHeading}>{dict.onboarding.privacyProtectionTitle}</Text>
        </View>
        <Text style={styles.bodyText}>{dict.onboarding.privacyProtectionBody}</Text>

        <View style={styles.settingControlRow}>
          <View style={styles.flexCol}>
            <Text style={styles.settingLabel}>{dict.settings.e2eeBackup}</Text>
            <Text style={styles.captionText}>{dict.settings.e2eeCaption}</Text>
          </View>
          <PrimaryButton
            label={state.e2eeBackupOptIn ? dict.settings.optedIn : dict.settings.localOnly}
            compact
            variant={state.e2eeBackupOptIn ? 'sage' : 'warm'}
            onPress={() => store.setE2eeBackupOptIn(!state.e2eeBackupOptIn)}
          />
        </View>
      </GlassFocalCard>

      <OutlinedEditorialCard>
        <View style={styles.iconTitleRow}>
          <AppIcon name="notebook" size={17} color={BRAND_PALETTE.deepNavy} />
          <Text style={styles.cardHeading}>{dict.settings.dataManagement}</Text>
        </View>

        <View style={styles.dataActionsStack}>
          <PrimaryButton
            label={dict.navigation.community}
            icon="users"
            variant="warm"
            onPress={() => router.push('/(main)/community')}
          />
          <PrimaryButton
            label={dict.reports.screenTitle}
            icon="share"
            variant="warm"
            onPress={() => router.push('/(main)/insights')}
          />

          {confirmWipeVisible ? (
            <WarmSurfaceCard>
              <Text style={styles.bodyText}>{dict.settings.wipeConfirm}</Text>
              <View style={styles.confirmRow}>
                <PrimaryButton
                  label={dict.common.delete}
                  icon="trash"
                  compact
                  variant="orange"
                  onPress={() => {
                    void store.wipeAllLocalJournalData().then(() => {
                      setConfirmWipeVisible(false);
                      setFeedbackToast(dict.settings.wipeSuccess);
                    });
                  }}
                />
                <PrimaryButton
                  label={dict.common.cancel}
                  compact
                  variant="outline"
                  onPress={() => setConfirmWipeVisible(false)}
                />
              </View>
            </WarmSurfaceCard>
          ) : (
            <PrimaryButton
              label={dict.settings.wipeAction}
              icon="trash"
              variant="outline"
              onPress={() => setConfirmWipeVisible(true)}
            />
          )}
        </View>
      </OutlinedEditorialCard>

      <WarmSurfaceCard>
        <Text style={styles.cardHeading}>{dict.settings.aboutTitle}</Text>
        <Text style={styles.captionText}>{dict.settings.aboutCaption}</Text>
        <Text style={styles.captionText}>{dict.common.philosophy}</Text>
      </WarmSurfaceCard>

      <NonClinicalBanner message={dict.onboarding.nonClinicalDisclaimerBody} />

      <Emergency114ConfirmationModal
        visible={emergencyModalVisible}
        title={dict.emergency.confirmCallTitle}
        description={dict.emergency.confirmCallMessage}
        confirmLabel={dict.emergency.callNowConfirmAction}
        cancelLabel={dict.common.cancel}
        onConfirmCall={() => {
          void store.emergencyService.confirmAndOpenDialer(true, state.language);
          setEmergencyModalVisible(false);
        }}
        onCancel={() => setEmergencyModalVisible(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  profileBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  avatarOrb: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: BRAND_PALETTE.sandMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileTextCol: {
    flex: 1,
    minWidth: 0,
  },
  profileTitle: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.warmBeige,
  },
  profileSubtitle: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.mist,
    marginTop: 2,
  },
  iconTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  cardHeading: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
    flexShrink: 1,
  },
  bodyText: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
  },
  captionText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.inkMuted,
  },
  langRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  langTile: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.sandMuted,
    paddingVertical: 11,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(10, 37, 64, 0.08)',
  },
  langTileActive: {
    backgroundColor: BRAND_PALETTE.deepNavy,
    borderColor: BRAND_PALETTE.deepNavy,
  },
  langTileText: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
  },
  langTileTextActive: {
    color: BRAND_PALETTE.warmBeige,
  },
  settingControlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  flexCol: {
    flex: 1,
  },
  settingLabel: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
  },
  settingSubLabel: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.inkMuted,
    marginTop: SPACING.xs,
  },
  timeoutRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  timeoutChip: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.sandMuted,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
  },
  timeoutChipActive: {
    backgroundColor: BRAND_PALETTE.deepNavy,
  },
  timeoutChipText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
  },
  timeoutChipTextActive: {
    color: BRAND_PALETTE.warmBeige,
  },
  dataActionsStack: {
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
});
