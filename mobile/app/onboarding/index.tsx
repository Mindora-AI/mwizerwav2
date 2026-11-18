/**
 * Calm glass onboarding — short, spacious, navy + beige.
 */

import { useMemo, useState, type JSX } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import type { SupportedLanguage } from '../../src/localization/types.ts';
import {
  NonClinicalBanner,
  PrimaryButton,
  SelectableChip,
} from '../../src/shared/components/DesignSystem.tsx';
import { AppIcon } from '../../src/shared/components/IconSystem.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import { useAppTheme } from '../../src/shared/theme/ThemeProvider.tsx';
import {
  BRAND_PALETTE,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../../src/shared/theme/tokens.ts';

type StepId = 'welcome' | 'privacy' | 'ready';

const COPY: Record<
  SupportedLanguage,
  {
    welcomeOverline: string;
    welcomeTitle: string;
    welcomeBody: string;
    privacyTitle: string;
    privacyBody: string;
    readyTitle: string;
    readyBody: string;
    continueLabel: string;
    finishLabel: string;
    skipLabel: string;
  }
> = {
  rw: {
    welcomeOverline: 'Mwizerwa AI',
    welcomeTitle: 'Umwanya wawe wo kwiyumva.',
    welcomeBody: 'Andika, ganira, cyangwa ruhuka. Byose biguma kuri telefone yawe.',
    privacyTitle: 'Ibanga n’umutekano.',
    privacyBody: 'Ikayi irinzwe. Igikumwe cyangwa isura bifunga ahantu hawe.',
    readyTitle: 'Witeguye gutangira.',
    readyBody: 'Hitamo ururimi, hanyuma injira udakeneye konti.',
    continueLabel: 'Komeza',
    finishLabel: 'Injira',
    skipLabel: 'Simbuka',
  },
  en: {
    welcomeOverline: 'Mwizerwa AI',
    welcomeTitle: 'A quiet space to feel.',
    welcomeBody: 'Write, talk, or rest. Everything stays on your phone.',
    privacyTitle: 'Private by design.',
    privacyBody: 'Your journal is encrypted. Fingerprint or Face ID keeps it locked.',
    readyTitle: 'Ready when you are.',
    readyBody: 'Choose your language, then enter without creating an account.',
    continueLabel: 'Continue',
    finishLabel: 'Enter',
    skipLabel: 'Skip',
  },
  fr: {
    welcomeOverline: 'Mwizerwa AI',
    welcomeTitle: 'Un espace calme pour ressentir.',
    welcomeBody: 'Écrivez, parlez ou reposez-vous. Tout reste sur votre téléphone.',
    privacyTitle: 'Confidentialité d’abord.',
    privacyBody: 'Votre journal est chiffré. Empreinte ou Face ID le protège.',
    readyTitle: 'Prêt quand vous l’êtes.',
    readyBody: 'Choisissez votre langue, puis entrez sans créer de compte.',
    continueLabel: 'Continuer',
    finishLabel: 'Entrer',
    skipLabel: 'Passer',
  },
};

export default function OnboardingScreen(): JSX.Element {
  const router = useRouter();
  const theme = useAppTheme();
  const { state, dict, store } = useAppStore();
  const lang = state.language;
  const copy = COPY[lang];
  const [step, setStep] = useState<StepId>('welcome');

  const stepIndex = step === 'welcome' ? 0 : step === 'privacy' ? 1 : 2;

  const finish = (): void => {
    store.completeOnboarding();
    router.replace('/(main)');
  };

  const heroIcon = useMemo(() => {
    if (step === 'privacy') {
      return 'lock' as const;
    }
    if (step === 'ready') {
      return 'sparkles' as const;
    }
    return 'home' as const;
  }, [step]);

  const title =
    step === 'welcome' ? copy.welcomeTitle : step === 'privacy' ? copy.privacyTitle : copy.readyTitle;
  const body =
    step === 'welcome' ? copy.welcomeBody : step === 'privacy' ? copy.privacyBody : copy.readyBody;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.canvas }]}>
      <View style={styles.topRow}>
        <Text style={[styles.brand, { color: theme.textPrimary }]}>{copy.welcomeOverline}</Text>
        {step !== 'ready' ? (
          <Pressable accessibilityRole="button" onPress={finish} hitSlop={8}>
            <Text style={[styles.skip, { color: theme.textSecondary }]}>{copy.skipLabel}</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.progressRow}>
        {[0, 1, 2].map((i) => (
          <View
            key={String(i)}
            style={[
              styles.progressSeg,
              {
                backgroundColor:
                  i <= stepIndex
                    ? theme.mode === 'dark'
                      ? BRAND_PALETTE.warmBeige
                      : BRAND_PALETTE.deepNavy
                    : theme.chipBg,
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.stage}>
        <View
          style={[
            styles.orb,
            {
              backgroundColor: theme.mode === 'dark' ? BRAND_PALETTE.sandMuted : BRAND_PALETTE.offWhite,
              borderColor: theme.surfaceGlassBorder,
            },
          ]}
        >
          <AppIcon name={heroIcon} size={34} color={BRAND_PALETTE.deepNavy} />
        </View>

        <Text style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
        <Text style={[styles.body, { color: theme.textSecondary }]}>{body}</Text>

        {step === 'ready' ? (
          <View style={styles.langBlock}>
            <Text style={[styles.langLabel, { color: theme.textSecondary }]}>
              {dict.onboarding.selectLanguagePrompt}
            </Text>
            <View style={styles.langRow}>
              {(
                [
                  { code: 'rw' as const, label: 'Ikinyarwanda' },
                  { code: 'en' as const, label: 'English' },
                  { code: 'fr' as const, label: 'Français' },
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
            <View style={styles.bioRow}>
              <PrimaryButton
                label={
                  state.biometricEnabled ? dict.settings.enabled : dict.settings.disabled
                }
                icon="lock"
                compact
                variant={state.biometricEnabled ? 'navy' : 'warm'}
                onPress={() => store.setBiometricEnabled(!state.biometricEnabled)}
              />
              <Text style={[styles.bioHint, { color: theme.textSecondary }]}>
                {dict.onboarding.setupBiometricsPrompt}
              </Text>
            </View>
            <NonClinicalBanner message={dict.onboarding.nonClinicalDisclaimerBody} />
          </View>
        ) : null}
      </View>

      <View style={styles.footer}>
        {step !== 'welcome' ? (
          <PrimaryButton
            label={dict.common.back}
            compact
            variant="warm"
            onPress={() =>
              setStep(step === 'ready' ? 'privacy' : 'welcome')
            }
          />
        ) : (
          <View style={styles.footerSpacer} />
        )}
        <View style={styles.footerPrimary}>
          <PrimaryButton
            label={step === 'ready' ? copy.finishLabel : copy.continueLabel}
            icon="chevron-right"
            variant="navy"
            onPress={() => {
              if (step === 'welcome') {
                setStep('privacy');
                return;
              }
              if (step === 'privacy') {
                setStep('ready');
                return;
              }
              finish();
            }}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SPACING.md,
  },
  brand: {
    ...TYPOGRAPHY_SCALE.cardTitle,
  },
  skip: {
    ...TYPOGRAPHY_SCALE.label,
  },
  progressRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: SPACING.xl,
  },
  progressSeg: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  stage: {
    flex: 1,
    justifyContent: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.xl,
  },
  orb: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginBottom: SPACING.sm,
  },
  title: {
    ...TYPOGRAPHY_SCALE.pageHeading,
  },
  body: {
    ...TYPOGRAPHY_SCALE.bodyLarge,
    maxWidth: 340,
  },
  langBlock: {
    marginTop: SPACING.md,
    gap: SPACING.md,
  },
  langLabel: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    textTransform: 'uppercase',
  },
  langRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  bioRow: {
    gap: SPACING.sm,
  },
  bioHint: {
    ...TYPOGRAPHY_SCALE.secondary,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  footerSpacer: {
    width: 72,
  },
  footerPrimary: {
    flex: 1,
  },
});
