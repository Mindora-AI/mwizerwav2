/**
 * Mwizerwa AI — Welcome & 4-Step Editorial Onboarding Experience (Section 4).
 *
 * Implements:
 * 1. Editorial Welcome Screen ("Your space to feel, reflect, and grow.") with language selector,
 *    "Begin your journey" primary CTA, and "I already use Mwizerwa" secondary CTA.
 * 2. Four visually distinct onboarding slides:
 *    - Slide 1: "Your feelings deserve a space."
 *    - Slide 2: "Get to know how you feel."
 *    - Slide 3: "Your thoughts. Your privacy." (with Biometric lock toggle)
 *    - Slide 4: "You don't have to figure everything out alone." (with 114 & non-clinical clarity)
 * 3. Animated progress indicator, Back/Continue/Skip controls, and zero cloud account requirement.
 */

import { useState, type JSX } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import type { SupportedLanguage } from '../../src/localization/types.ts';
import {
  Emergency114ConfirmationModal,
  NonClinicalBanner,
  PrimaryButton,
  WarmSurfaceCard,
} from '../../src/shared/components/DesignSystem.tsx';
import {
  EditorialIllustration,
  type EditorialIllustrationVariant,
} from '../../src/shared/components/EditorialIllustrations.tsx';
import { AppIcon } from '../../src/shared/components/IconSystem.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import { 
  BORDER_RADIUS,
  BRAND_PALETTE,
  FONT_FAMILIES,
  SPACING,
  TYPOGRAPHY_SCALE } from '../../src/shared/theme/tokens.ts';

interface EditorialOnboardingSlide {
  readonly id: string;
  readonly overline: Readonly<Record<SupportedLanguage, string>>;
  readonly headline: Readonly<Record<SupportedLanguage, string>>;
  readonly description: Readonly<Record<SupportedLanguage, string>>;
  readonly illustration: EditorialIllustrationVariant;
}

const WELCOME_COPY: Readonly<
  Record<
    SupportedLanguage,
    {
      readonly headline: string;
      readonly body: string;
      readonly primaryCta: string;
      readonly secondaryCta: string;
    }
  >
> = {
  rw: {
    headline: 'Ahantu hawe ho kwiyumva, gutekereza, no gukura.',
    body: 'Umwanya w’ibanga wo kugaragaza ibitekerezo byawe, gusobanukirwa amarangamutima yawe, no gutera intambwe nto z’umutuzo.',
    primaryCta: 'Tangira urugendo rwawe',
    secondaryCta: 'Nsanzwe nkoresha Mwizerwa',
  },
  en: {
    headline: 'Your space to feel, reflect, and grow.',
    body: 'A private space to express your thoughts, understand your emotions, and take small steps toward your well-being.',
    primaryCta: 'Begin your journey',
    secondaryCta: 'I already use Mwizerwa',
  },
  fr: {
    headline: 'Votre espace pour ressentir, réfléchir et grandir.',
    body: 'Un espace confidentiel pour exprimer vos pensées, comprendre vos émotions et avancer pas à pas vers votre bien-être.',
    primaryCta: 'Commencer votre parcours',
    secondaryCta: 'J’utilise déjà Mwizerwa',
  },
};

const ONBOARDING_SLIDES: readonly EditorialOnboardingSlide[] = [
  {
    id: 'express',
    overline: {
      rw: '01 • KWISANZURA',
      en: '01 • EXPRESS YOURSELF',
      fr: '01 • S’EXPRIMER LIBREMENT',
    },
    headline: {
      rw: 'Amarangamutima yawe akwiye umwanya.',
      en: 'Your feelings deserve a space.',
      fr: 'Vos émotions méritent un espace.',
    },
    description: {
      rw: 'Andika cyangwa uvuge mu mudendezo usesuye nta murandasi. Ibitekerezo byawe biguma ibyawe.',
      en: 'Write or speak freely offline. Your thoughts stay yours—without mandatory mood tags or cloud accounts.',
      fr: 'Écrivez ou parlez librement hors ligne. Vos pensées restent entièrement les vôtres.',
    },
    illustration: 'express-journal',
  },
  {
    id: 'patterns',
    overline: {
      rw: '02 • GUSOBANUKIRWA',
      en: '02 • EMOTIONAL PATTERNS',
      fr: '02 • TENDANCES ÉMOTIONNELLES',
    },
    headline: {
      rw: 'Menya uko wiyumva buri munsi.',
      en: 'Get to know how you feel.',
      fr: 'Apprenez à connaître ce que vous ressentez.',
    },
    description: {
      rw: 'Reba imigendekere y’amarangamutima yawe mu mbonerahamwe zisobanutse kandi zitari iz’isuzuma rya muganga.',
      en: 'Explore your mood patterns through simple, meaningful insights calculated entirely on your device.',
      fr: 'Explorez vos tendances d’humeur grâce à des aperçus clairs et bienveillants calculés sur votre appareil.',
    },
    illustration: 'mood-patterns',
  },
  {
    id: 'privacy',
    overline: {
      rw: '03 • IBANGA RYAWE',
      en: '03 • PRIVACY FIRST',
      fr: '03 • CONFIDENTIALITÉ ABSOLUE',
    },
    headline: {
      rw: 'Ibitekerezo byawe. Ibanga ryawe.',
      en: 'Your thoughts. Your privacy.',
      fr: 'Vos pensées. Votre vie privée.',
    },
    description: {
      rw: 'Ikayi yawe irinzwe na SQLCipher (AES-256) kuri telefone yawe. Ni wowe ugenga amakuru yawe yose.',
      en: 'Your journal is encrypted locally with SQLCipher (AES-256). You remain in complete control of your information.',
      fr: 'Votre journal est chiffré localement avec SQLCipher (AES-256). Vous gardez le contrôle total de vos données.',
    },
    illustration: 'privacy-vault',
  },
  {
    id: 'support',
    overline: {
      rw: '04 • UBUFASHA NYABWO',
      en: '04 • REAL HUMAN CONNECTION',
      fr: '04 • SOUTIEN HUMAIN RÉEL',
    },
    headline: {
      rw: 'Ntugomba kubyikorera wenyine.',
      en: "You don't have to figure everything out alone.",
      fr: 'Vous n’avez pas à tout affronter seul(e).',
    },
    description: {
      rw: 'Bona imyitozo yo gutuza, imvugo 52 z’Ikinyarwanda, abajyanama bemewe mu Rwanda, na nimero itishyurwa 114.',
      en: 'Discover offline calming exercises, 52 Kinyarwanda phrases, verified Rwandan professionals, and the 114 helpline.',
      fr: 'Découvrez des exercices d’apaisement hors ligne, 52 expressions en Kinyarwanda, des professionnels vérifiés et le 114.',
    },
    illustration: 'human-support',
  },
];

export default function OnboardingScreen(): JSX.Element {
  const router = useRouter();
  const { state, dict, store } = useAppStore();

  const [stage, setStage] = useState<'welcome' | 'carousel'>('welcome');
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [emergencyModalOpen, setEmergencyModalOpen] = useState<boolean>(false);

  const lang = state.language;
  const welcomeText = WELCOME_COPY[lang] ?? WELCOME_COPY.en;
  const activeSlide = ONBOARDING_SLIDES[slideIndex] ?? ONBOARDING_SLIDES[0];

  const handleFinishOnboarding = (): void => {
    store.completeOnboarding();
    router.replace('/(main)');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Top Bar: Brand Mark, Language Switcher & 114 Emergency Pill */}
      <View style={styles.topBar}>
        <View style={styles.brandBadge}>
          <View style={styles.brandDot} />
          <Text style={styles.brandLabel}>MWIZERWA AI</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={dict.navigation.emergency114}
          onPress={() => setEmergencyModalOpen(true)}
          style={styles.emergencyChip}
        >
          <AppIcon name="phone" size={13} color={BRAND_PALETTE.deepNavy} />
          <Text style={styles.emergencyChipText}>114</Text>
        </Pressable>
      </View>

      {/* Elegant Language Selection Bar (Section 4.4) */}
      <View style={styles.languageSelectorRow}>
        {(['rw', 'en', 'fr'] as const).map((code) => {
          const isSelected = lang === code;
          const label =
            code === 'rw' ? 'Ikinyarwanda' : code === 'en' ? 'English' : 'Français';
          return (
            <Pressable
              key={code}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              onPress={() => store.setLanguage(code)}
              style={[
                styles.langPill,
                isSelected ? styles.langPillActive : styles.langPillInactive,
              ]}
            >
              <Text
                style={[
                  styles.langPillText,
                  isSelected ? styles.langPillTextActive : null,
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {stage === 'welcome' ? (
          <View style={styles.stageContainer}>
            <EditorialIllustration variant="welcome-orbital" />

            <View style={styles.editorialCopyBlock}>
              <Text style={styles.overlineText}>RWANDA • OFFLINE WELLNESS COMPANION</Text>
              <Text accessibilityRole="header" style={styles.displayHeadline}>
                {welcomeText.headline}
              </Text>
              <Text style={styles.supportingBody}>{welcomeText.body}</Text>
            </View>

            <View style={styles.ctaStack}>
              <PrimaryButton
                label={welcomeText.primaryCta}
                icon="chevron-right"
                variant="navy"
                onPress={() => {
                  setSlideIndex(0);
                  setStage('carousel');
                }}
              />
              <PrimaryButton
                label={welcomeText.secondaryCta}
                variant="warm"
                onPress={handleFinishOnboarding}
              />
            </View>
          </View>
        ) : (
          <View style={styles.stageContainer}>
            {/* Progress Indicator Pills + Skip */}
            <View style={styles.progressHeaderRow}>
              <View style={styles.progressDotsRow}>
                {ONBOARDING_SLIDES.map((s, idx) => (
                  <Pressable
                    key={s.id}
                    accessibilityRole="button"
                    onPress={() => setSlideIndex(idx)}
                    style={[
                      styles.progressDot,
                      idx === slideIndex ? styles.progressDotActive : null,
                    ]}
                  />
                ))}
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={handleFinishOnboarding}
                style={styles.skipButton}
              >
                <Text style={styles.skipButtonText}>{dict.common.skipOptional}</Text>
              </Pressable>
            </View>

            {/* Slide Artwork */}
            <EditorialIllustration variant={activeSlide.illustration} />

            {/* Slide Editorial Typography */}
            <View style={styles.editorialCopyBlock}>
              <Text style={styles.overlineText}>{activeSlide.overline[lang]}</Text>
              <Text accessibilityRole="header" style={styles.slideHeadline}>
                {activeSlide.headline[lang]}
              </Text>
              <Text style={styles.supportingBody}>{activeSlide.description[lang]}</Text>
            </View>

            {/* Contextual Controls on Slide 3 (Biometrics) & Slide 4 (Non-Clinical Disclaimer) */}
            {slideIndex === 2 ? (
              <WarmSurfaceCard>
                <View style={styles.biometricRow}>
                  <View style={styles.biometricTextCol}>
                    <Text style={styles.biometricTitle}>
                      {dict.onboarding.setupBiometricsPrompt}
                    </Text>
                    <Text style={styles.biometricCaption}>
                      OS Fingerprint / Face Unlock
                    </Text>
                  </View>
                  <PrimaryButton
                    label={state.biometricEnabled ? dict.common.confirm : dict.common.skipOptional}
                    icon="lock"
                    compact
                    variant={state.biometricEnabled ? 'sage' : 'outline'}
                    onPress={() => store.setBiometricEnabled(!state.biometricEnabled)}
                  />
                </View>
              </WarmSurfaceCard>
            ) : null}

            {slideIndex === 3 ? (
              <NonClinicalBanner message={dict.onboarding.nonClinicalDisclaimerBody} />
            ) : null}

            {/* Navigation Footer */}
            <View style={styles.carouselNavRow}>
              <PrimaryButton
                label={dict.common.back}
                icon="chevron-left"
                variant="warm"
                onPress={() => {
                  if (slideIndex === 0) {
                    setStage('welcome');
                  } else {
                    setSlideIndex(slideIndex - 1);
                  }
                }}
              />
              <View style={styles.nextBtnFlex}>
                {slideIndex < ONBOARDING_SLIDES.length - 1 ? (
                  <PrimaryButton
                    label={dict.common.continueAction}
                    icon="chevron-right"
                    variant="navy"
                    onPress={() => setSlideIndex(slideIndex + 1)}
                  />
                ) : (
                  <PrimaryButton
                    label={dict.onboarding.enterWithoutAccountCta}
                    icon="check"
                    variant="navy"
                    onPress={handleFinishOnboarding}
                  />
                )}
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <Emergency114ConfirmationModal
        visible={emergencyModalOpen}
        title={dict.emergency.confirmCallTitle}
        description={dict.emergency.confirmCallMessage}
        confirmLabel={dict.emergency.callNowConfirmAction}
        cancelLabel={dict.common.cancel}
        onConfirmCall={() => {
          void store.emergencyService.confirmAndOpenDialer(true, lang);
          setEmergencyModalOpen(false);
        }}
        onCancel={() => setEmergencyModalOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.deepNavy,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  brandBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
  },
  brandDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: BRAND_PALETTE.sandMuted,
  },
  brandLabel: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.warmBeige,
    letterSpacing: 1.2,
  },
  emergencyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: BRAND_PALETTE.sandMuted,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.pill,
  },
  emergencyChipText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontFamily: FONT_FAMILIES.displayBold,
    color: BRAND_PALETTE.deepNavy,
  },
  languageSelectorRow: {
    flexDirection: 'row',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xs,
  },
  langPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: BORDER_RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langPillActive: {
    backgroundColor: BRAND_PALETTE.deepNavy,
  },
  langPillInactive: {
    backgroundColor: BRAND_PALETTE.warmBeige,
  },
  langPillText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
  },
  langPillTextActive: {
    color: BRAND_PALETTE.warmBeige,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    flexGrow: 1,
    justifyContent: 'space-between',
  },
  stageContainer: {
    flex: 1,
    justifyContent: 'space-between',
    gap: SPACING.lg,
  },
  editorialCopyBlock: {
    gap: SPACING.sm,
  },
  overlineText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: 'rgba(245, 240, 232, 0.55)',
    letterSpacing: 1.1,
  },
  displayHeadline: {
    ...TYPOGRAPHY_SCALE.display,
    color: BRAND_PALETTE.warmBeige,
  },
  slideHeadline: {
    ...TYPOGRAPHY_SCALE.largeHeading,
    color: BRAND_PALETTE.warmBeige,
  },
  supportingBody: {
    ...TYPOGRAPHY_SCALE.bodyLarge,
    color: 'rgba(245, 240, 232, 0.68)',
  },
  ctaStack: {
    gap: SPACING.sm,
    paddingTop: SPACING.sm,
  },
  progressHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  progressDot: {
    width: 10,
    height: 8,
    borderRadius: 4,
    backgroundColor: BRAND_PALETTE.warmBeige,
  },
  progressDotActive: {
    width: 32,
    backgroundColor: BRAND_PALETTE.deepNavy,
  },
  skipButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  skipButtonText: {
    ...TYPOGRAPHY_SCALE.label,
    color: 'rgba(245, 240, 232, 0.55)',
  },
  biometricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  biometricTextCol: {
    flex: 1,
    gap: 2,
  },
  biometricTitle: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
  },
  biometricCaption: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.inkMuted,
  },
  carouselNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingTop: SPACING.xs,
  },
  nextBtnFlex: {
    flex: 1,
  },
});
