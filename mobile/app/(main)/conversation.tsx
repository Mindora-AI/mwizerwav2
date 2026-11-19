/**
 * Guided conversation / check-in with reliable keyboard avoidance.
 */

import { useEffect, useRef, useState, type JSX } from 'react';
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ConversationComposer,
  TypingIndicator,
  renderConversationItem,
} from '../../src/features/conversation/ConversationUi.tsx';
import { localizedVoiceCaptureDraft } from '../../src/features/conversation/conversationService.ts';
import type { ConversationMessage } from '../../src/features/conversation/conversationTypes.ts';
import {
  EditorialEmptyState,
  Emergency114ConfirmationModal,
  ScreenContainer,
} from '../../src/shared/components/DesignSystem.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import { BRAND_PALETTE, SPACING, TYPOGRAPHY_SCALE } from '../../src/shared/theme/tokens.ts';

export default function ConversationScreen(): JSX.Element {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { state, dict, store } = useAppStore();
  const listRef = useRef<FlatList<ConversationMessage>>(null);
  const [draft, setDraft] = useState<string>('');
  const [emergencyModalVisible, setEmergencyModalVisible] = useState<boolean>(false);
  const [keyboardVisible, setKeyboardVisible] = useState<boolean>(false);

  const exerciseLabels = {
    breathing: dict.conversation.exerciseBreathing,
    grounding: dict.conversation.exerciseGrounding,
    quotes: dict.conversation.exerciseQuotes,
  };

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvent, () => {
      setKeyboardVisible(true);
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    });
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const scrollToEnd = (): void => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  };

  const handleSend = async (text: string, source: 'typed' | 'voice'): Promise<void> => {
    const outgoing = text.trim();
    if (!outgoing) {
      return;
    }
    setDraft('');
    await store.sendConversationMessage(outgoing, source);
    scrollToEnd();
  };

  const handleToggleMic = async (): Promise<void> => {
    if (state.isListening) {
      const result = await store.stopVoiceCapture();
      const captured =
        result.transcript.trim() || localizedVoiceCaptureDraft(state.language);
      setDraft(captured);
      if (state.voiceReplyEnabled && result.transcript.trim()) {
        await handleSend(result.transcript, 'voice');
      }
      return;
    }
    await store.startVoiceCapture();
  };

  const composerBottomInset = keyboardVisible
    ? Math.max(insets.bottom, 12)
    : 88 + Math.max(insets.bottom - 8, 0);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
    >
      <ScreenContainer
        compact
        scrollable={false}
        overline={dict.common.nonClinicalBadge}
        title={dict.conversation.screenTitle}
        subtitle={dict.conversation.subtitle}
        emergencyLabel={dict.navigation.emergency114}
        onPressEmergency114={() => setEmergencyModalVisible(true)}
        offlineBadgeLabel={dict.common.offlineReadyBadge}
        footer={
          <ConversationComposer
            value={draft}
            onChangeText={setDraft}
            placeholder={dict.conversation.inputPlaceholder}
            sendLabel={dict.conversation.send}
            micLabel={dict.conversation.micLabel}
            speakerLabel={dict.conversation.speakerLabel}
            listeningLabel={dict.conversation.listening}
            speechToSpeechHint={dict.conversation.speechToSpeechHint}
            speakingLabel={dict.conversation.speaking}
            isListening={state.isListening}
            isSpeaking={state.isSpeaking}
            voiceReplyEnabled={state.voiceReplyEnabled}
            canSend={draft.trim().length > 0 && !state.isAssistantTyping}
            bottomInset={composerBottomInset}
            onSend={() => {
              void handleSend(draft, 'typed');
            }}
            onToggleMic={() => {
              void handleToggleMic();
            }}
            onToggleVoiceReply={() => store.setVoiceReplyEnabled(!state.voiceReplyEnabled)}
          />
        }
      >
        <FlatList
          ref={listRef}
          style={styles.flex}
          data={state.conversationMessages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
          onContentSizeChange={scrollToEnd}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <EditorialEmptyState
                icon="message"
                title={dict.conversation.emptyTitle}
                description={dict.conversation.emptyBody}
              />
            </View>
          }
          ListFooterComponent={
            <View>
              {state.isAssistantTyping ? (
                <TypingIndicator label={dict.conversation.typing} />
              ) : state.conversationMessages.length > 0 ? (
                <Text style={styles.savedHint}>{dict.conversation.savedToJournal}</Text>
              ) : null}
              {state.conversationApiError ? (
                <Text style={styles.apiErrorHint}>
                  Offline reply used — AI server unreachable. Check VPS/Colab URL in
                  mobile/.env
                </Text>
              ) : null}
            </View>
          }
          renderItem={({ item }) =>
            renderConversationItem({
              message: item,
              assistantLabel: dict.conversation.assistantLabel,
              tryExerciseLabel: dict.conversation.tryExercise,
              exerciseLabels,
              onPressExercise: (section) => {
                router.push({
                  pathname: '/(main)/resources',
                  params: {
                    section,
                    exercise:
                      section === 'grounding'
                        ? 'grounding-54321'
                        : section === 'breathing'
                          ? 'box-breathing'
                          : undefined,
                  },
                });
              },
            })
          }
        />
      </ScreenContainer>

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
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: BRAND_PALETTE.deepNavy,
  },
  listContent: {
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.md,
    gap: SPACING.xl,
    flexGrow: 1,
  },
  emptyWrap: {
    paddingTop: SPACING.xl,
  },
  savedHint: {
    ...TYPOGRAPHY_SCALE.caption,
    textAlign: 'center',
    color: 'rgba(245, 240, 232, 0.55)',
    marginTop: 4,
  },
  apiErrorHint: {
    ...TYPOGRAPHY_SCALE.caption,
    textAlign: 'center',
    color: 'rgba(242, 153, 74, 0.9)',
    marginTop: 8,
    paddingHorizontal: SPACING.md,
  },
});
