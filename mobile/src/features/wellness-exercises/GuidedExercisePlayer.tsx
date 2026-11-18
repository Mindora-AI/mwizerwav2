/**
 * Step-by-step guided exercise player with timer, progress, and optional voice.
 */

import { useEffect, useMemo, useRef, useState, type FC } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { SupportedLanguage } from '../../localization/types.ts';
import { PrimaryButton } from '../../shared/components/DesignSystem.tsx';
import { AppIcon } from '../../shared/components/IconSystem.tsx';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../../shared/theme/tokens.ts';
import type {
  BreathPhaseVisual,
  GuidedExerciseDefinition,
} from './guidedExerciseCatalog.ts';

export interface GuidedExercisePlayerCopy {
  readonly start: string;
  readonly pause: string;
  readonly resume: string;
  readonly next: string;
  readonly back: string;
  readonly done: string;
  readonly startAgain: string;
  readonly voiceOn: string;
  readonly voiceOff: string;
  readonly stepOf: string;
  readonly completed: string;
}

export interface GuidedExercisePlayerProps {
  readonly exercise: GuidedExerciseDefinition;
  readonly language: SupportedLanguage;
  readonly copy: GuidedExercisePlayerCopy;
  readonly voiceEnabled: boolean;
  readonly onToggleVoice: () => void;
  readonly onSpeak: (text: string) => void;
  readonly onStopSpeak: () => void;
  readonly onClose: () => void;
}

function orbSizeForPhase(phase: BreathPhaseVisual | undefined, secondsLeft: number, total: number): number {
  const progress = total > 0 ? secondsLeft / total : 1;
  if (phase === 'inhale' || phase === 'double_inhale') {
    return Math.round(118 + (1 - progress) * 48);
  }
  if (phase === 'exhale') {
    return Math.round(166 - (1 - progress) * 48);
  }
  if (phase === 'hold' || phase === 'hold_empty') {
    return 150;
  }
  return 132;
}

export const GuidedExercisePlayer: FC<GuidedExercisePlayerProps> = ({
  exercise,
  language,
  copy,
  voiceEnabled,
  onToggleVoice,
  onSpeak,
  onStopSpeak,
  onClose,
}) => {
  const steps = exercise.steps;
  const [stepIndex, setStepIndex] = useState(0);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(
    steps[0]?.durationSeconds ?? 0,
  );
  const spokenStepRef = useRef<string | null>(null);

  const step = steps[stepIndex];
  const isTimed = typeof step?.durationSeconds === 'number' && step.durationSeconds > 0;
  const totalTimed = step?.durationSeconds ?? 0;

  const progressRatio = useMemo(() => {
    if (steps.length === 0) {
      return 0;
    }
    if (completed) {
      return 1;
    }
    return (stepIndex + (isTimed && totalTimed > 0 ? 1 - secondsLeft / totalTimed : 0)) / steps.length;
  }, [completed, isTimed, secondsLeft, stepIndex, steps.length, totalTimed]);

  const goToStep = (nextIndex: number): void => {
    if (nextIndex < 0) {
      return;
    }
    if (nextIndex >= steps.length) {
      setCompleted(true);
      setRunning(false);
      onStopSpeak();
      return;
    }
    const next = steps[nextIndex];
    setStepIndex(nextIndex);
    setSecondsLeft(next?.durationSeconds ?? 0);
    setCompleted(false);
    spokenStepRef.current = null;
    if (next?.durationSeconds) {
      setRunning(true);
    } else {
      setRunning(false);
    }
  };

  useEffect(() => {
    spokenStepRef.current = null;
    setStepIndex(0);
    setCompleted(false);
    setRunning(false);
    setSecondsLeft(steps[0]?.durationSeconds ?? 0);
  }, [exercise.id, steps]);

  useEffect(() => {
    if (!voiceEnabled || completed || !step) {
      return;
    }
    if (spokenStepRef.current === step.id) {
      return;
    }
    spokenStepRef.current = step.id;
    onSpeak(step.instruction[language]);
  }, [completed, language, onSpeak, step, voiceEnabled]);

  useEffect(() => {
    if (!running || completed || !isTimed) {
      return;
    }
    if (secondsLeft <= 0) {
      goToStep(stepIndex + 1);
      return;
    }
    const timer = setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [completed, isTimed, running, secondsLeft, stepIndex]);

  const orbSize = orbSizeForPhase(step?.breathPhase, secondsLeft, totalTimed);

  if (completed) {
    return (
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.overline}>{exercise.category.toUpperCase()}</Text>
          <Pressable accessibilityRole="button" onPress={onClose} hitSlop={8}>
            <AppIcon name="chevron-left" size={18} color={BRAND_PALETTE.warmBeige} />
          </Pressable>
        </View>
        <View style={styles.completeStage}>
          <View style={styles.checkOrb}>
            <AppIcon name="check" size={28} color={BRAND_PALETTE.deepNavy} />
          </View>
          <Text style={styles.completeTitle}>{copy.completed}</Text>
          <Text style={styles.instruction}>{exercise.title[language]}</Text>
        </View>
        <View style={styles.actionsRow}>
          <PrimaryButton
            label={copy.startAgain}
            variant="sage"
            onPress={() => {
              goToStep(0);
              setRunning(Boolean(steps[0]?.durationSeconds));
            }}
          />
          <PrimaryButton label={copy.back} compact variant="warm" onPress={onClose} />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.overline}>
            {exercise.category.toUpperCase()} · {exercise.durationMinutes} min
          </Text>
          <Text style={styles.title}>{exercise.title[language]}</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={voiceEnabled ? copy.voiceOn : copy.voiceOff}
          onPress={onToggleVoice}
          style={[styles.voiceChip, voiceEnabled ? styles.voiceChipOn : null]}
        >
          <AppIcon
            name="speaker"
            size={14}
            color={voiceEnabled ? BRAND_PALETTE.deepNavy : BRAND_PALETTE.warmBeige}
          />
        </Pressable>
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.round(progressRatio * 100)}%` }]} />
      </View>
      <Text style={styles.stepMeta}>
        {copy.stepOf
          .replace('{current}', String(stepIndex + 1))
          .replace('{total}', String(steps.length))}
      </Text>

      <View style={styles.stage}>
        <View style={styles.halo} />
        <View
          style={[
            styles.orb,
            {
              width: orbSize,
              height: orbSize,
              borderRadius: orbSize / 2,
            },
          ]}
        >
          {isTimed ? (
            <Text style={styles.timerNumber}>{secondsLeft}s</Text>
          ) : (
            <AppIcon name={exercise.icon} size={28} color={BRAND_PALETTE.deepNavy} />
          )}
          {step?.breathPhase ? (
            <Text style={styles.phaseLabel}>{step.breathPhase.replace('_', ' ')}</Text>
          ) : null}
        </View>
      </View>

      <Text accessibilityLiveRegion="polite" style={styles.instruction}>
        {step?.instruction[language]}
      </Text>

      <View style={styles.actionsRow}>
        {stepIndex > 0 ? (
          <PrimaryButton
            label={copy.back}
            icon="chevron-left"
            compact
            variant="warm"
            onPress={() => goToStep(stepIndex - 1)}
          />
        ) : (
          <PrimaryButton label={copy.back} compact variant="warm" onPress={onClose} />
        )}

        {isTimed ? (
          <View style={styles.flexGrow}>
            <PrimaryButton
              label={running ? copy.pause : secondsLeft === totalTimed ? copy.start : copy.resume}
              icon={running ? 'pause' : 'play'}
              variant="sage"
              onPress={() => setRunning((prev) => !prev)}
            />
          </View>
        ) : (
          <View style={styles.flexGrow}>
            <PrimaryButton
              label={stepIndex >= steps.length - 1 ? copy.done : copy.next}
              icon="chevron-right"
              variant="sage"
              onPress={() => goToStep(stepIndex + 1)}
            />
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(245, 240, 232, 0.16)',
    borderColor: 'rgba(245, 240, 232, 0.28)',
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  overline: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.sandMuted,
  },
  title: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.warmBeige,
  },
  voiceChip: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(245, 240, 232, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 240, 232, 0.22)',
  },
  voiceChipOn: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderColor: BRAND_PALETTE.warmBeige,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(245, 240, 232, 0.16)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: BRAND_PALETTE.sandMuted,
    borderRadius: 3,
  },
  stepMeta: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: 'rgba(245, 240, 232, 0.62)',
  },
  stage: {
    height: 210,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(230, 221, 210, 0.22)',
  },
  orb: {
    backgroundColor: BRAND_PALETTE.sandMuted,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  timerNumber: {
    ...TYPOGRAPHY_SCALE.display,
    color: BRAND_PALETTE.deepNavy,
  },
  phaseLabel: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
    textTransform: 'uppercase',
    letterSpacing: 1.1,
  },
  instruction: {
    ...TYPOGRAPHY_SCALE.bodyLarge,
    color: BRAND_PALETTE.warmBeige,
    textAlign: 'center',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  flexGrow: {
    flex: 1,
  },
  completeStage: {
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.lg,
  },
  checkOrb: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: BRAND_PALETTE.sandMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeTitle: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.warmBeige,
  },
});
