/**
 * Mwizerwa AI — Grouped Settings, Security, Biometrics & Privacy Experience (Section 9).
 *
 * Organized into:
 * 1. Application Profile & Local Vault Status
 * 2. Language Preferences (Kinyarwanda, English, Français)
 * 3. Security, Biometrics & Inactivity Auto-Lock
 * 4. Privacy & Optional Zero-Knowledge E2EE Backup
 * 5. Local Data Management (Export & Confirmed Local Data Wipe)
 * 6. About Mwizerwa AI & Version Metadata
 */

import { useState, type JSX } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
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

  const handleSwitchLanguage = (lang: SupportedLanguage): void => {
    store.setLanguage(lang);
  };

  return (
    <ScreenContainer
      overline="PREFERENCES & PRIVACY VAULT"
      title={dict.navigation.settings}
      subtitle={dict.onboarding.privacyProtectionTitle}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyModalVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      {feedbackToast ? <MoodBadge mood="positive" label={feedbackToast} /> : null}

      {/* 1. Application Profile & Local Vault Status */}
      <NavyFeatureCard>
        <View style={styles.rowBetween}>
          <View style={styles.profileBadgeRow}>
            <View style={styles.avatarOrb}>
              <AppIcon name="shield-check" size={22} color={BRAND_PALETTE.deepNavy} />
            </View>
            <View>
              <Text style={styles.profileTitle}>Local Private Vault</Text>
              <Text style={styles.profileSubtitle}>
                Zero cloud account required • {state.entries.length} local entries
              </Text>
            </View>
          </View>
        </View>
      </NavyFeatureCard>

      {/* 2. Language Preferences */}
      <WarmSurfaceCard>
        <View style={styles.sectionHeaderRow}>
          <View style={styles.iconTitleRow}>
            <AppIcon name="globe" size={17} color={BRAND_PALETTE.deepNavy} />
            <Text style={styles.cardHeading}>{dict.onboarding.selectLanguagePrompt}</Text>
          </View>
        </View>

        <View style={styles.langRow}>
          {(
            [
              { code: 'rw', label: 'Ikinyarwanda' },
              { code: 'en', label: 'English' },
              { code: 'fr', label: 'Français' },
            ] as const
          ).map((item) => {
            const isSelected = state.language === item.code;
            return (
              <Pressable
                key={item.code}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                onPress={() => handleSwitchLanguage(item.code)}
                style={[
                  styles.langTile,
                  isSelected ? styles.langTileActive : null,
                ]}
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

      {/* 3. Security & Biometrics */}
      <OutlinedEditorialCard>
        <View style={styles.iconTitleRow}>
          <AppIcon name="lock" size={17} color={BRAND_PALETTE.deepNavy} />
          <Text style={styles.cardHeading}>Security & Biometrics</Text>
        </View>
        <Text style={styles.bodyText}>{dict.onboarding.setupBiometricsPrompt}</Text>

        <View style={styles.settingControlRow}>
          <Text style={styles.settingLabel}>Biometric App Lock</Text>
          <PrimaryButton
            label={state.biometricEnabled ? 'Enabled' : 'Disabled'}
            icon="lock"
            compact
            variant={state.biometricEnabled ? 'sage' : 'warm'}
            onPress={() => store.setBiometricEnabled(!state.biometricEnabled)}
          />
        </View>

        <Text style={styles.settingSubLabel}>Auto-Lock Inactivity Timeout</Text>
        <View style={styles.timeoutRow}>
          {([60, 120, 300] as const).map((sec) => {
            const active = state.inactivityTimeoutSeconds === sec;
            return (
              <Pressable
                key={String(sec)}
                accessibilityRole="button"
                onPress={() => store.setInactivityTimeoutSeconds(sec)}
                style={[
                  styles.timeoutChip,
                  active ? styles.timeoutChipActive : null,
                ]}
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
          label="Lock Application Now"
          icon="lock"
          compact
          variant="navy"
          onPress={() => {
            store.setSessionLocked(true);
            router.replace('/authentication/lock');
          }}
        />
      </OutlinedEditorialCard>

      {/* 4. Privacy & Optional Zero-Knowledge E2EE Backup */}
      <GlassFocalCard>
        <View style={styles.iconTitleRow}>
          <AppIcon name="shield-check" size={17} color={BRAND_PALETTE.deepNavy} />
          <Text style={styles.cardHeading}>{dict.onboarding.privacyProtectionTitle}</Text>
        </View>
        <Text style={styles.bodyText}>{dict.onboarding.privacyProtectionBody}</Text>

        <View style={styles.settingControlRow}>
          <View style={styles.flexCol}>
            <Text style={styles.settingLabel}>Optional E2EE Cloud Backup</Text>
            <Text style={styles.captionText}>
              Client-encrypted AES-256-GCM ciphertext only
            </Text>
          </View>
          <PrimaryButton
            label={state.e2eeBackupOptIn ? 'Opted In' : 'Local Only'}
            compact
            variant={state.e2eeBackupOptIn ? 'sage' : 'warm'}
            onPress={() => store.setE2eeBackupOptIn(!state.e2eeBackupOptIn)}
          />
        </View>
      </GlassFocalCard>

      {/* 5. Local Data Management */}
      <OutlinedEditorialCard>
        <View style={styles.iconTitleRow}>
          <AppIcon name="notebook" size={17} color={BRAND_PALETTE.deepNavy} />
          <Text style={styles.cardHeading}>Data Management</Text>
        </View>

        <View style={styles.dataActionsStack}>
          <PrimaryButton
            label={dict.reports.screenTitle}
            icon="share"
            variant="warm"
            onPress={() => router.push('/(main)/insights')}
          />

          {confirmWipeVisible ? (
            <WarmSurfaceCard>
              <Text style={styles.bodyText}>
                Permanently delete all local journal entries and encrypted audio files from this device?
              </Text>
              <View style={styles.confirmRow}>
                <PrimaryButton
                  label={dict.common.delete}
                  icon="trash"
                  compact
                  variant="orange"
                  onPress={() => {
                    void store.wipeAllLocalJournalData().then(() => {
                      setConfirmWipeVisible(false);
                      setFeedbackToast('All local journal entries and audio files were wiped.');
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
              label="Delete All Local Journal Data"
              icon="trash"
              variant="outline"
              onPress={() => setConfirmWipeVisible(true)}
            />
          )}
        </View>
      </OutlinedEditorialCard>

      {/* 6. About Mwizerwa AI */}
      <WarmSurfaceCard>
        <Text style={styles.cardHeading}>About Mwizerwa AI</Text>
        <Text style={styles.captionText}>
          Version 1.0.0 • Expo SDK 58 • SQLCipher AES-256 • Sentiment Adapter: mock-deterministic-v1
        </Text>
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
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  profileBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  avatarOrb: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: BRAND_PALETTE.sageGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileTitle: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.offWhite,
  },
  profileSubtitle: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.warmBeige,
    marginTop: 2,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  cardHeading: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
  },
  bodyText: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
  },
  captionText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.coolGray,
  },
  langRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  langTile: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.offWhite,
    paddingVertical: 11,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: BRAND_PALETTE.warmBeige,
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
    color: BRAND_PALETTE.offWhite,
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
    color: BRAND_PALETTE.coolGray,
    marginTop: SPACING.xs,
  },
  timeoutRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  timeoutChip: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.warmBeige,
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
    color: BRAND_PALETTE.offWhite,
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
