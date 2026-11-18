/**
 * Settings / Profile — theme, language, avatar, biometrics, backend sync.
 */

import { useState, type JSX } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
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
  SelectableChip,
  WarmSurfaceCard,
} from '../../src/shared/components/DesignSystem.tsx';
import { AppIcon } from '../../src/shared/components/IconSystem.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import type { AppThemeMode } from '../../src/shared/theme/appTheme.ts';
import {
  BRAND_PALETTE,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../../src/shared/theme/tokens.ts';

const AVATAR_PRESETS = ['😊', '🌿', '🕊️', '🌙', '☀️', '💙'] as const;

export default function SettingsScreen(): JSX.Element {
  const router = useRouter();
  const { state, dict, store } = useAppStore();
  const [confirmWipeVisible, setConfirmWipeVisible] = useState<boolean>(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [emergencyModalVisible, setEmergencyModalVisible] = useState<boolean>(false);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState<boolean>(false);

  const profileSubtitle = dict.settings.profileSubtitle.replace(
    '{count}',
    String(state.entries.length),
  );

  const syncLabel =
    state.backendSyncStatus === 'syncing'
      ? dict.settings.syncing
      : state.backendConnected
        ? dict.settings.syncOk
        : dict.settings.syncError;

  const isEmojiAvatar =
    !!state.profileAvatarUri && AVATAR_PRESETS.includes(state.profileAvatarUri as (typeof AVATAR_PRESETS)[number]);
  const isImageAvatar =
    !!state.profileAvatarUri && state.profileAvatarUri.startsWith('http');

  return (
    <ScreenContainer
      overline={dict.settings.overline}
      title={dict.navigation.settings}
      subtitle={dict.onboarding.privacyProtectionTitle}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyModalVisible(true)}
      offlineBadgeLabel={
        state.backendConnected ? dict.settings.syncOk : dict.common.offlineReadyBadge
      }
    >
      {feedbackToast ? <MoodBadge mood="positive" label={feedbackToast} /> : null}

      <NavyFeatureCard>
        <View style={styles.profileBadgeRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={dict.settings.changePhoto}
            onPress={() => setAvatarPickerOpen((v) => !v)}
            style={styles.avatarOrb}
          >
            {isImageAvatar ? (
              <Image source={{ uri: state.profileAvatarUri! }} style={styles.avatarImage} />
            ) : isEmojiAvatar ? (
              <Text style={styles.avatarEmoji}>{state.profileAvatarUri}</Text>
            ) : (
              <Text style={styles.avatarInitials}>
                {(state.profileDisplayName || 'M').slice(0, 1).toUpperCase()}
              </Text>
            )}
          </Pressable>
          <View style={styles.profileTextCol}>
            <Text style={styles.profileTitle}>{state.profileDisplayName}</Text>
            <Text style={styles.profileSubtitle}>{profileSubtitle}</Text>
            <Text style={styles.profileHint}>{dict.settings.changePhoto}</Text>
          </View>
        </View>

        {avatarPickerOpen ? (
          <View style={styles.avatarPicker}>
            {AVATAR_PRESETS.map((emoji) => {
              const selected = state.profileAvatarUri === emoji;
              return (
                <Pressable
                  key={emoji}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    store.setProfileAvatarUri(emoji);
                    setAvatarPickerOpen(false);
                  }}
                  style={[
                    styles.avatarPreset,
                    selected ? styles.avatarPresetSelected : null,
                  ]}
                >
                  <Text style={styles.avatarPresetEmoji}>{emoji}</Text>
                </Pressable>
              );
            })}
            <PrimaryButton
              label={dict.settings.removePhoto}
              compact
              variant="warm"
              onPress={() => {
                store.setProfileAvatarUri(null);
                setAvatarPickerOpen(false);
              }}
            />
          </View>
        ) : null}
      </NavyFeatureCard>

      <WarmSurfaceCard>
        <View style={styles.iconTitleRow}>
          <AppIcon name="globe" size={17} color={BRAND_PALETTE.deepNavy} />
          <Text style={styles.cardHeading}>{dict.onboarding.selectLanguagePrompt}</Text>
        </View>
        <View style={styles.chipRow}>
          {(
            [
              { code: 'rw' as SupportedLanguage, label: 'Ikinyarwanda' },
              { code: 'en' as SupportedLanguage, label: 'English' },
              { code: 'fr' as SupportedLanguage, label: 'Français' },
            ] as const
          ).map((item) => (
            <SelectableChip
              key={item.code}
              label={item.label}
              selected={state.language === item.code}
              onPress={() => store.setLanguage(item.code)}
            />
          ))}
        </View>
      </WarmSurfaceCard>

      <WarmSurfaceCard>
        <View style={styles.iconTitleRow}>
          <AppIcon name="sparkles" size={17} color={BRAND_PALETTE.deepNavy} />
          <Text style={styles.cardHeading}>{dict.settings.appearanceTitle}</Text>
        </View>
        <View style={styles.chipRow}>
          {(
            [
              { mode: 'light' as AppThemeMode, label: dict.settings.themeLight },
              { mode: 'dark' as AppThemeMode, label: dict.settings.themeDark },
            ] as const
          ).map((item) => (
            <SelectableChip
              key={item.mode}
              label={item.label}
              selected={state.themeMode === item.mode}
              onPress={() => store.setThemeMode(item.mode)}
            />
          ))}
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
              <SelectableChip
                key={String(sec)}
                label={`${sec / 60} min`}
                selected={active}
                showCheck={false}
                onPress={() => store.setInactivityTimeoutSeconds(sec)}
              />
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
        <Text style={styles.captionText}>{syncLabel}</Text>
        <PrimaryButton
          label={dict.settings.syncNow}
          icon="share"
          compact
          variant="outline"
          onPress={() => {
            void store.syncWithBackend('manual').then(() => {
              setFeedbackToast(
                store.getState().backendConnected
                  ? dict.settings.syncOk
                  : dict.settings.syncError,
              );
            });
          }}
        />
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
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: BRAND_PALETTE.sandMuted,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: BRAND_PALETTE.warmBeige,
  },
  avatarImage: {
    width: 72,
    height: 72,
  },
  avatarEmoji: {
    fontSize: 34,
  },
  avatarInitials: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
  },
  avatarPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
    alignItems: 'center',
  },
  avatarPreset: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(245, 240, 232, 0.16)',
    borderWidth: 1.5,
    borderColor: 'rgba(245, 240, 232, 0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarPresetSelected: {
    borderColor: BRAND_PALETTE.warmBeige,
    backgroundColor: 'rgba(245, 240, 232, 0.28)',
  },
  avatarPresetEmoji: {
    fontSize: 22,
  },
  profileTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  profileTitle: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.warmBeige,
  },
  profileSubtitle: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.mist,
  },
  profileHint: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.sandMuted,
    marginTop: 4,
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
  chipRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    marginTop: SPACING.xs,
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
