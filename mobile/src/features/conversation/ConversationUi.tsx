/**
 * Calm conversation UI — high-contrast reading, soft beige bubbles, glass composer.
 */

import type { FC, ReactElement } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  FONT_FAMILIES,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../../shared/theme/tokens.ts';
import { AppIcon } from '../../shared/components/IconSystem.tsx';
import type { ConversationMessage, WellnessExerciseId } from './conversationTypes.ts';

export const UserMessageBubble: FC<{ readonly text: string }> = ({ text }) => (
  <View style={styles.userRow}>
    <View style={styles.userBubble}>
      <Text style={styles.userBubbleText}>{text}</Text>
    </View>
  </View>
);

export const AssistantMessageBlock: FC<{
  readonly assistantLabel: string;
  readonly text: string;
  readonly tryExerciseLabel: string;
  readonly exerciseLabel: string | null;
  readonly onPressExercise?: () => void;
}> = ({ assistantLabel, text, tryExerciseLabel, exerciseLabel, onPressExercise }) => (
  <View style={styles.assistantBlock}>
    <Text style={styles.assistantName}>{assistantLabel}</Text>
    <Text style={styles.assistantText}>{text}</Text>
    {exerciseLabel && onPressExercise ? (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${tryExerciseLabel}: ${exerciseLabel}`}
        onPress={onPressExercise}
        style={styles.exerciseCta}
      >
        <AppIcon name="wind" size={15} color={BRAND_PALETTE.deepNavy} />
        <View style={styles.exerciseCtaCopy}>
          <Text style={styles.exerciseCtaTitle} numberOfLines={1}>
            {exerciseLabel}
          </Text>
        </View>
        <AppIcon name="chevron-right" size={14} color={BRAND_PALETTE.deepNavy} />
      </Pressable>
    ) : null}
  </View>
);

export const TypingIndicator: FC<{ readonly label: string }> = ({ label }) => (
  <View style={styles.assistantBlock}>
    <Text style={styles.assistantName}>{label}</Text>
    <View style={styles.typingDotsRow}>
      <View style={[styles.typingDot, styles.typingDotA]} />
      <View style={[styles.typingDot, styles.typingDotB]} />
      <View style={[styles.typingDot, styles.typingDotC]} />
    </View>
  </View>
);

export function exerciseDisplayLabel(
  exerciseId: WellnessExerciseId,
  labels: {
    readonly breathing: string;
    readonly grounding: string;
    readonly quotes: string;
  },
): string {
  if (exerciseId === 'breathing') {
    return labels.breathing;
  }
  if (exerciseId === 'grounding') {
    return labels.grounding;
  }
  return labels.quotes;
}

export const ConversationComposer: FC<{
  readonly value: string;
  readonly onChangeText: (text: string) => void;
  readonly placeholder: string;
  readonly sendLabel: string;
  readonly micLabel: string;
  readonly speakerLabel: string;
  readonly listeningLabel: string;
  readonly speechToSpeechHint: string;
  readonly speakingLabel: string;
  readonly isListening: boolean;
  readonly isSpeaking: boolean;
  readonly voiceReplyEnabled: boolean;
  readonly canSend: boolean;
  readonly bottomInset: number;
  readonly onSend: () => void;
  readonly onToggleMic: () => void;
  readonly onToggleVoiceReply: () => void;
}> = ({
  value,
  onChangeText,
  placeholder,
  sendLabel,
  micLabel,
  speakerLabel,
  listeningLabel,
  speechToSpeechHint,
  speakingLabel,
  isListening,
  isSpeaking,
  voiceReplyEnabled,
  canSend,
  bottomInset,
  onSend,
  onToggleMic,
  onToggleVoiceReply,
}) => (
  <View style={[styles.composerWrap, { paddingBottom: bottomInset }]}>
    {voiceReplyEnabled ? (
      <Text style={styles.modeHint} numberOfLines={1}>
        {isSpeaking ? speakingLabel : speechToSpeechHint}
      </Text>
    ) : null}
    <View style={styles.composerBar}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={micLabel}
        accessibilityState={{ selected: isListening }}
        hitSlop={8}
        onPress={onToggleMic}
        style={[styles.composerIconButton, isListening ? styles.composerIconButtonLive : null]}
      >
        <AppIcon name="mic" size={16} color={BRAND_PALETTE.deepNavy} />
      </Pressable>

      <TextInput
        accessibilityLabel={placeholder}
        placeholder={isListening ? listeningLabel : placeholder}
        placeholderTextColor={BRAND_PALETTE.inkMuted}
        value={value}
        onChangeText={onChangeText}
        multiline
        style={styles.composerInput}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={speakerLabel}
        accessibilityState={{ selected: voiceReplyEnabled }}
        hitSlop={8}
        onPress={onToggleVoiceReply}
        style={[
          styles.composerIconButton,
          voiceReplyEnabled ? styles.composerIconButtonOn : null,
        ]}
      >
        <AppIcon
          name="speaker"
          size={16}
          color={voiceReplyEnabled ? BRAND_PALETTE.warmBeige : BRAND_PALETTE.deepNavy}
        />
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={sendLabel}
        disabled={!canSend}
        hitSlop={6}
        onPress={onSend}
        style={[styles.sendButton, !canSend ? styles.sendButtonDisabled : null]}
      >
        <AppIcon name="send" size={15} color={BRAND_PALETTE.warmBeige} />
      </Pressable>
    </View>
  </View>
);

export function renderConversationItem(params: {
  readonly message: ConversationMessage;
  readonly assistantLabel: string;
  readonly tryExerciseLabel: string;
  readonly exerciseLabels: {
    readonly breathing: string;
    readonly grounding: string;
    readonly quotes: string;
  };
  readonly onPressExercise: (section: 'breathing' | 'grounding' | 'phrases') => void;
}): ReactElement {
  const { message } = params;
  if (message.role === 'user') {
    return <UserMessageBubble text={message.content} />;
  }
  return (
    <AssistantMessageBlock
      assistantLabel={params.assistantLabel}
      text={message.content}
      tryExerciseLabel={params.tryExerciseLabel}
      exerciseLabel={
        message.recommendation
          ? exerciseDisplayLabel(message.recommendation.id, params.exerciseLabels)
          : null
      }
      onPressExercise={
        message.recommendation
          ? () => params.onPressExercise(message.recommendation!.section)
          : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  userRow: {
    width: '100%',
    alignItems: 'flex-end',
    paddingLeft: 40,
  },
  userBubble: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: 22,
    borderBottomRightRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: '100%',
  },
  userBubbleText: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
  },
  assistantBlock: {
    width: '100%',
    paddingRight: 4,
    gap: 10,
  },
  assistantName: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: 'rgba(245, 240, 232, 0.72)',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  assistantText: {
    ...TYPOGRAPHY_SCALE.bodyLarge,
    color: BRAND_PALETTE.offWhite,
    lineHeight: 26,
  },
  exerciseCta: {
    marginTop: 4,
    alignSelf: 'flex-start',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  exerciseCtaCopy: {
    flexShrink: 1,
  },
  exerciseCtaTitle: {
    ...TYPOGRAPHY_SCALE.label,
    fontFamily: FONT_FAMILIES.displaySemibold,
    color: BRAND_PALETTE.deepNavy,
  },
  typingDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(245, 240, 232, 0.7)',
  },
  typingDotA: { opacity: 0.35 },
  typingDotB: { opacity: 0.6 },
  typingDotC: { opacity: 0.95 },
  composerWrap: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.sm,
    gap: 8,
    backgroundColor: BRAND_PALETTE.deepNavy,
    borderTopWidth: 1,
    borderTopColor: 'rgba(245, 240, 232, 0.12)',
  },
  modeHint: {
    ...TYPOGRAPHY_SCALE.caption,
    color: 'rgba(245, 240, 232, 0.55)',
    textAlign: 'center',
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: 28,
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  composerIconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: BRAND_PALETTE.sandMuted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  composerIconButtonLive: {
    backgroundColor: BRAND_PALETTE.offWhite,
    borderWidth: 1,
    borderColor: BRAND_PALETTE.deepNavy,
  },
  composerIconButtonOn: {
    backgroundColor: BRAND_PALETTE.deepNavy,
  },
  composerInput: {
    flex: 1,
    minHeight: 38,
    maxHeight: 110,
    paddingTop: 9,
    paddingBottom: 9,
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
  },
  sendButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: BRAND_PALETTE.deepNavy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.35,
  },
});
