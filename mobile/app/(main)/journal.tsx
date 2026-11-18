/**
 * Mwizerwa AI — Immersive Text & Voice Journaling Studio + Timeline + Reading View (Section 7).
 *
 * Implements:
 * 7.1 Distraction-free personal notebook editor (with optional mood selector & draft saving)
 * 7.2 Futuristic Voice Journaling Studio (animated 16-bar waveform, duration counter,
 *     pause/resume/stop/cancel, Vosk offline transcription preview & editing)
 * 7.3 Searchable, mood-filterable, type-filterable Journal Timeline
 * 7.4 Reading-focused Entry Detail View with Edit, Delete confirmation, and independent
 *     "Delete Audio Only (Keep Text)" action.
 */

import { useEffect, useState, type JSX } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { toUserFacingError } from '../../src/core/errors/appErrors.ts';
import type { JournalEntryRecord } from '../../src/database/repositories/journalRepository.ts';
import { isConversationJournalEntry } from '../../src/features/conversation/conversationService.ts';
import { formatLocalizedDate } from '../../src/localization/index.ts';
import type { SentimentLabel } from '../../src/services/ai/sentimentAnalyzer.ts';
import {
  EditorialEmptyState,
  Emergency114ConfirmationModal,
  ErrorRecoveryBanner,
  GlassFocalCard,
  MoodBadge,
  NavyFeatureCard,
  OutlinedEditorialCard,
  PrimaryButton,
  ScreenContainer,
  SearchInputField,
  WarmSurfaceCard,
} from '../../src/shared/components/DesignSystem.tsx';
import { AppIcon } from '../../src/shared/components/IconSystem.tsx';
import { useAppStore } from '../../src/shared/hooks/useAppStore.ts';
import { moodEmoji } from '../../src/shared/theme/moodEmojis.ts';
import {
  BORDER_RADIUS,
  BRAND_PALETTE,
  SPACING,
  TYPOGRAPHY_SCALE,
} from '../../src/shared/theme/tokens.ts';

type JournalWorkspaceTab = 'write' | 'voice' | 'timeline';

const WAVEFORM_BASE_HEIGHTS = [16, 28, 42, 22, 54, 36, 62, 44, 30, 58, 38, 48, 26, 40, 24, 18];

function formatDurationClock(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function JournalScreen(): JSX.Element {
  const { state, dict, store } = useAppStore();

  const [activeTab, setActiveTab] = useState<JournalWorkspaceTab>('write');
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntryRecord | null>(null);
  const [confirmDeleteEntryId, setConfirmDeleteEntryId] = useState<string | null>(null);

  // Text Editor state
  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [optionalMood, setOptionalMood] = useState<SentimentLabel | null>(null);

  // Voice Studio state
  const [voiceStage, setVoiceStage] = useState<
    'idle' | 'recording' | 'paused' | 'review'
  >('idle');
  const [voiceDurationMs, setVoiceDurationMs] = useState<number>(0);
  const [waveTick, setWaveTick] = useState<number>(0);
  const [transcriptReviewText, setTranscriptReviewText] = useState<string>('');
  const [voiceTitle, setVoiceTitle] = useState<string>('');

  // Timeline filter state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [moodFilter, setMoodFilter] = useState<SentimentLabel | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'text' | 'voice' | 'checkin'>('all');

  // Feedback banners
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [emergencyModalVisible, setEmergencyModalVisible] = useState<boolean>(false);

  // Live timer & waveform animation tick while actively recording
  useEffect(() => {
    if (voiceStage !== 'recording') {
      return;
    }
    const interval = setInterval(() => {
      setVoiceDurationMs((prev) => prev + 500);
      setWaveTick((prev) => (prev + 1) % WAVEFORM_BASE_HEIGHTS.length);
    }, 500);
    return () => clearInterval(interval);
  }, [voiceStage]);

  const handleSaveTextEntry = async (isDraft: boolean): Promise<void> => {
    setErrorBanner(null);
    setStatusToast(null);
    try {
      if (editingEntryId) {
        await store.updateJournalEntry(editingEntryId, {
          title,
          content,
          userMoodTag: optionalMood,
          isDraft,
        });
        setEditingEntryId(null);
      } else {
        await store.createJournalEntry({
          entryType: 'text',
          title,
          content,
          language: state.language,
          userMoodTag: optionalMood,
          isDraft,
        });
      }
      setTitle('');
      setContent('');
      setOptionalMood(null);
      setStatusToast(dict.journaling.savedLocallySuccess);
      setActiveTab('timeline');
    } catch (err) {
      const friendly = toUserFacingError(err, state.language);
      setErrorBanner(friendly.userMessage);
    }
  };

  const handleStartVoiceRecording = async (): Promise<void> => {
    setErrorBanner(null);
    setStatusToast(null);
    try {
      await store.voiceService.startRecording(state.language);
      setVoiceDurationMs(0);
      setVoiceStage('recording');
    } catch (err) {
      const friendly = toUserFacingError(err, state.language);
      setErrorBanner(friendly.userMessage);
    }
  };

  const handlePauseOrResumeVoice = (): void => {
    try {
      if (voiceStage === 'recording') {
        store.voiceService.pauseRecording();
        setVoiceStage('paused');
      } else if (voiceStage === 'paused') {
        store.voiceService.resumeRecording();
        setVoiceStage('recording');
      }
    } catch (err) {
      setErrorBanner(toUserFacingError(err, state.language).userMessage);
    }
  };

  const handleStopAndTranscribeVoice = async (): Promise<void> => {
    setErrorBanner(null);
    try {
      store.voiceService.appendAudioChunk('', voiceDurationMs);
      const session = await store.voiceService.stopAndTranscribe();
      setTranscriptReviewText(session.transcriptDraft);
      setVoiceStage('review');
    } catch (err) {
      setErrorBanner(toUserFacingError(err, state.language).userMessage);
    }
  };

  const handleConfirmSaveVoiceEntry = async (): Promise<void> => {
    setErrorBanner(null);
    try {
      store.voiceService.editReviewedTranscript(transcriptReviewText);
      await store.voiceService.confirmAndSaveVoiceEntry({ title: voiceTitle });
      await store.refreshEntries();
      setVoiceTitle('');
      setTranscriptReviewText('');
      setVoiceDurationMs(0);
      setVoiceStage('idle');
      setStatusToast(dict.journaling.savedLocallySuccess);
      setActiveTab('timeline');
    } catch (err) {
      setErrorBanner(toUserFacingError(err, state.language).userMessage);
    }
  };

  const filteredEntries = state.entries.filter((entry) => {
    if (moodFilter !== 'all') {
      const effective = entry.userMoodTag ?? entry.sentimentLabel;
      if (effective !== moodFilter) {
        return false;
      }
    }
    if (typeFilter === 'checkin') {
      if (!isConversationJournalEntry(entry)) {
        return false;
      }
    } else if (typeFilter === 'text') {
      if (entry.entryType !== 'text' || isConversationJournalEntry(entry)) {
        return false;
      }
    } else if (typeFilter !== 'all' && entry.entryType !== typeFilter) {
      return false;
    }
    const q = searchQuery.trim().toLowerCase();
    if (q.length > 0) {
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.content.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <ScreenContainer
      overline={dict.journaling.notebookOverline}
      title={dict.journaling.screenTitle}
      subtitle={dict.journaling.sentimentMockBadge}
      emergencyLabel={dict.navigation.emergency114}
      onPressEmergency114={() => setEmergencyModalVisible(true)}
      offlineBadgeLabel={dict.common.offlineReadyBadge}
    >
      {errorBanner ? <ErrorRecoveryBanner message={errorBanner} /> : null}
      {statusToast ? (
        <MoodBadge mood="positive" label={statusToast} />
      ) : null}

      {/* Top Mode Switcher: Write | Voice | History — stacked icon + label for calm spacing */}
      <View style={styles.modeSwitcherBar}>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setSelectedEntry(null);
            setActiveTab('write');
          }}
          style={[
            styles.modeTab,
            activeTab === 'write' && !selectedEntry ? styles.modeTabActive : null,
          ]}
        >
          <AppIcon
            name="notebook"
            size={18}
            color={
              activeTab === 'write' && !selectedEntry
                ? BRAND_PALETTE.warmBeige
                : BRAND_PALETTE.deepNavy
            }
          />
          <Text
            style={[
              styles.modeTabText,
              activeTab === 'write' && !selectedEntry ? styles.modeTabTextActive : null,
            ]}
            numberOfLines={1}
          >
            {dict.journaling.writeTab}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setSelectedEntry(null);
            setActiveTab('voice');
          }}
          style={[
            styles.modeTab,
            activeTab === 'voice' && !selectedEntry ? styles.modeTabActive : null,
          ]}
        >
          <AppIcon
            name="waveform"
            size={18}
            color={
              activeTab === 'voice' && !selectedEntry
                ? BRAND_PALETTE.warmBeige
                : BRAND_PALETTE.deepNavy
            }
          />
          <Text
            style={[
              styles.modeTabText,
              activeTab === 'voice' && !selectedEntry ? styles.modeTabTextActive : null,
            ]}
            numberOfLines={1}
          >
            {dict.journaling.voiceTab}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setSelectedEntry(null);
            setActiveTab('timeline');
          }}
          style={[
            styles.modeTab,
            activeTab === 'timeline' || selectedEntry ? styles.modeTabActive : null,
          ]}
        >
          <AppIcon
            name="calendar"
            size={18}
            color={
              activeTab === 'timeline' || selectedEntry
                ? BRAND_PALETTE.warmBeige
                : BRAND_PALETTE.deepNavy
            }
          />
          <Text
            style={[
              styles.modeTabText,
              activeTab === 'timeline' || selectedEntry ? styles.modeTabTextActive : null,
            ]}
            numberOfLines={1}
          >
            {dict.journaling.historyTab}
          </Text>
        </Pressable>
      </View>

      {/* 7.4 Reading-Focused Entry Details View */}
      {selectedEntry ? (
        <OutlinedEditorialCard>
          <View style={styles.detailHeaderRow}>
            <MoodBadge
              mood={selectedEntry.userMoodTag ?? selectedEntry.sentimentLabel}
              label={
                (selectedEntry.userMoodTag ?? selectedEntry.sentimentLabel) === 'positive'
                  ? dict.journaling.moodPositive
                  : (selectedEntry.userMoodTag ?? selectedEntry.sentimentLabel) === 'negative'
                    ? dict.journaling.moodNegative
                    : dict.journaling.moodNeutral
              }
              isMock={selectedEntry.sentimentModelVersion?.includes('mock') ?? true}
            />
            <Text style={styles.detailDateText}>
              {formatLocalizedDate(selectedEntry.createdAt, state.language)}
            </Text>
          </View>

          {selectedEntry.title ? (
            <Text style={styles.detailHeading}>{selectedEntry.title}</Text>
          ) : null}
          <Text style={styles.detailBodyText}>{selectedEntry.content}</Text>

          {/* Independent Audio Deletion Action for Voice Entries (Section 1.3) */}
          {selectedEntry.audioRecordingId ? (
            <WarmSurfaceCard>
              <View style={styles.audioMetaRow}>
                <AppIcon name="waveform" size={18} color={BRAND_PALETTE.deepNavy} />
                <Text style={styles.audioMetaLabel}>
                  Encrypted Audio Recording (AES-256-GCM)
                </Text>
              </View>
              <PrimaryButton
                label={dict.voiceJournal.deleteAudioOnlyAction}
                icon="trash"
                compact
                variant="orange"
                onPress={() => {
                  const recId = selectedEntry.audioRecordingId;
                  if (recId) {
                    void store.deleteVoiceAudioIndependently(recId).then(() => {
                      setSelectedEntry({
                        ...selectedEntry,
                        audioRecordingId: null,
                      });
                      setStatusToast(dict.voiceJournal.audioDeletedConfirmation);
                    });
                  }
                }}
              />
            </WarmSurfaceCard>
          ) : null}

          {confirmDeleteEntryId === selectedEntry.id ? (
            <WarmSurfaceCard>
              <Text style={styles.confirmPromptText}>
                {dict.journaling.deleteConfirmPrompt}
              </Text>
              <View style={styles.detailActionsRow}>
                <PrimaryButton
                  label={dict.common.delete}
                  icon="trash"
                  compact
                  variant="orange"
                  onPress={() => {
                    void store.deleteJournalEntry(selectedEntry.id).then(() => {
                      setConfirmDeleteEntryId(null);
                      setSelectedEntry(null);
                    });
                  }}
                />
                <PrimaryButton
                  label={dict.common.cancel}
                  compact
                  variant="outline"
                  onPress={() => setConfirmDeleteEntryId(null)}
                />
              </View>
            </WarmSurfaceCard>
          ) : (
            <View style={styles.detailActionsRow}>
              <PrimaryButton
                label={dict.common.back}
                icon="chevron-left"
                compact
                variant="warm"
                onPress={() => setSelectedEntry(null)}
              />
              <PrimaryButton
                label={dict.common.edit}
                icon="edit"
                compact
                variant="navy"
                onPress={() => {
                  setEditingEntryId(selectedEntry.id);
                  setTitle(selectedEntry.title);
                  setContent(selectedEntry.content);
                  setOptionalMood(selectedEntry.userMoodTag);
                  setSelectedEntry(null);
                  setActiveTab('write');
                }}
              />
              <PrimaryButton
                label={dict.common.delete}
                icon="trash"
                compact
                variant="outline"
                onPress={() => setConfirmDeleteEntryId(selectedEntry.id)}
              />
            </View>
          )}
        </OutlinedEditorialCard>
      ) : null}

      {/* 7.1 Distraction-Free Personal Notebook Editor */}
      {!selectedEntry && activeTab === 'write' ? (
        <View style={styles.notebookStack}>
          <View style={styles.notebookSheet}>
            <View style={styles.notebookMetaRow}>
              <Text style={styles.notebookDateStamp}>
                {formatLocalizedDate(new Date().toISOString(), state.language)}
              </Text>
              <View style={styles.encryptionTag}>
                <AppIcon name="lock" size={12} color={BRAND_PALETTE.sandMuted} />
                <Text style={styles.encryptionTagText}>LOCAL SQLCIPHER</Text>
              </View>
            </View>

            <TextInput
              accessibilityLabel={dict.journaling.titlePlaceholder}
              placeholder={dict.journaling.titlePlaceholder}
              placeholderTextColor={BRAND_PALETTE.inkMuted}
              value={title}
              onChangeText={setTitle}
              style={styles.notebookTitleInput}
            />

            <View style={styles.notebookDivider} />

            <TextInput
              accessibilityLabel={dict.journaling.contentPlaceholder}
              placeholder={dict.journaling.contentPlaceholder}
              placeholderTextColor={BRAND_PALETTE.inkMuted}
              value={content}
              onChangeText={setContent}
              multiline
              style={styles.notebookBodyInput}
            />
          </View>

          <WarmSurfaceCard>
            <Text style={styles.optionalLabel}>{dict.journaling.optionalMoodLabel}</Text>
            <View style={styles.moodPillsRow}>
              {(
                [
                  { value: 'positive' as const, label: dict.journaling.moodPositive },
                  { value: 'neutral' as const, label: dict.journaling.moodNeutral },
                  { value: 'negative' as const, label: dict.journaling.moodNegative },
                ] as const
              ).map((opt) => {
                const selected = optionalMood === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() =>
                      setOptionalMood(selected ? null : opt.value)
                    }
                    style={[
                      styles.moodSelectChip,
                      selected ? styles.moodSelectChipActive : null,
                    ]}
                  >
                    <Text style={styles.moodSelectEmoji}>{moodEmoji(opt.value)}</Text>
                    <Text
                      style={[
                        styles.moodSelectLabel,
                        selected ? styles.moodSelectLabelActive : null,
                      ]}
                      numberOfLines={1}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </WarmSurfaceCard>

          <View style={styles.editorBottomActions}>
            <PrimaryButton
              label={dict.journaling.saveDraft}
              compact
              variant="warm"
              onPress={() => {
                void handleSaveTextEntry(true);
              }}
            />
            <View style={styles.savePrimaryFlex}>
              <PrimaryButton
                label={dict.journaling.saveEntry}
                icon="check"
                variant="navy"
                onPress={() => {
                  void handleSaveTextEntry(false);
                }}
              />
            </View>
          </View>
        </View>
      ) : null}

      {/* 7.2 Futuristic Voice Journaling Studio */}
      {!selectedEntry && activeTab === 'voice' ? (
        <View style={styles.voiceStudioStack}>
          {voiceStage !== 'review' ? (
            <NavyFeatureCard>
              <View style={styles.voiceTopBadgeRow}>
                <View style={styles.voskChip}>
                  <AppIcon name="waveform" size={13} color={BRAND_PALETTE.sandMuted} />
                  <Text style={styles.voskChipText}>{dict.voiceJournal.offlineVoskBadge}</Text>
                </View>
                <Text style={styles.voiceClockText}>
                  {formatDurationClock(voiceDurationMs)}
                </Text>
              </View>

              {/* Animated 16-Bar Waveform Visualization */}
              <View style={styles.waveformVisualizerBox}>
                {WAVEFORM_BASE_HEIGHTS.map((baseH, idx) => {
                  const isRecording = voiceStage === 'recording';
                  const dynamicHeight = isRecording
                    ? ((baseH + ((idx + waveTick) % 5) * 9) % 64) + 12
                    : Math.round(baseH * 0.45);
                  return (
                    <View
                      key={String(idx)}
                      style={[
                        styles.waveBar,
                        {
                          height: dynamicHeight,
                          backgroundColor: isRecording
                            ? idx % 3 === 0
                              ? BRAND_PALETTE.sandMuted
                              : BRAND_PALETTE.warmBeige
                            : BRAND_PALETTE.inkMuted,
                        },
                      ]}
                    />
                  );
                })}
              </View>

              <Text style={styles.voiceInstructionText}>
                {dict.voiceJournal.permissionPrompt}
              </Text>

              {voiceStage === 'idle' ? (
                <PrimaryButton
                  label={dict.voiceJournal.startRecording}
                  icon="waveform"
                  variant="sage"
                  onPress={() => {
                    void handleStartVoiceRecording();
                  }}
                />
              ) : (
                <View style={styles.voiceControlsStack}>
                  <View style={styles.voiceRowControls}>
                    <PrimaryButton
                      label={
                        voiceStage === 'recording'
                          ? dict.voiceJournal.pauseRecording
                          : dict.voiceJournal.resumeRecording
                      }
                      icon={voiceStage === 'recording' ? 'pause' : 'play'}
                      compact
                      variant="warm"
                      onPress={handlePauseOrResumeVoice}
                    />
                    <PrimaryButton
                      label={dict.voiceJournal.cancelRecording}
                      icon="trash"
                      compact
                      variant="orange"
                      onPress={() => {
                        store.voiceService.cancelRecording();
                        setVoiceDurationMs(0);
                        setVoiceStage('idle');
                      }}
                    />
                  </View>
                  <PrimaryButton
                    label={dict.voiceJournal.stopAndTranscribe}
                    icon="stop"
                    variant="sage"
                    onPress={() => {
                      void handleStopAndTranscribeVoice();
                    }}
                  />
                </View>
              )}
            </NavyFeatureCard>
          ) : (
            <GlassFocalCard>
              <Text style={styles.cardHeading}>
                {dict.voiceJournal.reviewTranscriptTitle}
              </Text>
              <TextInput
                accessibilityLabel={dict.journaling.titlePlaceholder}
                placeholder={dict.journaling.titlePlaceholder}
                placeholderTextColor={BRAND_PALETTE.inkMuted}
                value={voiceTitle}
                onChangeText={setVoiceTitle}
                style={styles.notebookTitleInput}
              />
              <TextInput
                accessibilityLabel={dict.voiceJournal.reviewTranscriptTitle}
                value={transcriptReviewText}
                onChangeText={setTranscriptReviewText}
                multiline
                style={styles.notebookBodyInput}
              />
              <View style={styles.voiceRowControls}>
                <PrimaryButton
                  label={dict.common.cancel}
                  compact
                  variant="warm"
                  onPress={() => {
                    store.voiceService.cancelRecording();
                    setVoiceStage('idle');
                  }}
                />
                <View style={styles.savePrimaryFlex}>
                  <PrimaryButton
                    label={dict.journaling.saveEntry}
                    icon="check"
                    variant="navy"
                    onPress={() => {
                      void handleConfirmSaveVoiceEntry();
                    }}
                  />
                </View>
              </View>
            </GlassFocalCard>
          )}
        </View>
      ) : null}

      {/* 7.3 Journal History Timeline */}
      {!selectedEntry && activeTab === 'timeline' ? (
        <View style={styles.timelineStack}>
          <SearchInputField
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={dict.journaling.searchPlaceholder}
          />

          {/* Mood & Entry Type Filters */}
          <View style={styles.filterPillsRow}>
            {(['all', 'positive', 'neutral', 'negative'] as const).map((m) => (
              <Pressable
                key={m}
                accessibilityRole="button"
                onPress={() => setMoodFilter(m)}
                style={[
                  styles.filterChip,
                  moodFilter === m ? styles.filterChipActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    moodFilter === m ? styles.filterChipTextActive : null,
                  ]}
                >
                  {m === 'all'
                    ? dict.journaling.allTones
                    : m === 'positive'
                      ? dict.journaling.moodPositive
                      : m === 'negative'
                        ? dict.journaling.moodNegative
                        : dict.journaling.moodNeutral}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.filterPillsRow}>
            {(['all', 'text', 'voice', 'checkin'] as const).map((t) => (
              <Pressable
                key={t}
                accessibilityRole="button"
                onPress={() => setTypeFilter(t)}
                style={[
                  styles.filterChip,
                  typeFilter === t ? styles.filterChipActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    typeFilter === t ? styles.filterChipTextActive : null,
                  ]}
                >
                  {t === 'all'
                    ? dict.journaling.allTypes
                    : t === 'voice'
                      ? dict.journaling.voiceNotes
                      : t === 'checkin'
                        ? dict.journaling.checkInFilter
                        : dict.journaling.writtenNotes}
                </Text>
              </Pressable>
            ))}
          </View>

          {filteredEntries.length === 0 ? (
            <EditorialEmptyState
              icon="notebook"
              title={dict.journaling.emptyStateTitle}
              description={dict.journaling.emptyStateBody}
              actionLabel={dict.journaling.newEntryTitle}
              onAction={() => setActiveTab('write')}
            />
          ) : (
            <View style={styles.entriesList}>
              {filteredEntries.map((entry) => {
                const effectiveMood = entry.userMoodTag ?? entry.sentimentLabel;
                const moodText =
                  effectiveMood === 'positive'
                    ? dict.journaling.moodPositive
                    : effectiveMood === 'negative'
                      ? dict.journaling.moodNegative
                      : dict.journaling.moodNeutral;

                return (
                  <Pressable
                    key={entry.id}
                    accessibilityRole="button"
                    onPress={() => setSelectedEntry(entry)}
                    style={styles.timelineEntryCard}
                  >
                    <View style={styles.timelineCardTop}>
                      <View style={styles.timelineTypeBadge}>
                        <AppIcon
                          name={
                            isConversationJournalEntry(entry)
                              ? 'message'
                              : entry.entryType === 'voice'
                                ? 'waveform'
                                : 'notebook'
                          }
                          size={14}
                          color={BRAND_PALETTE.deepNavy}
                        />
                        <Text style={styles.timelineDateText}>
                          {formatLocalizedDate(entry.createdAt, state.language)}
                          {entry.isDraft ? ' • DRAFT' : ''}
                        </Text>
                      </View>
                      <MoodBadge mood={effectiveMood} label={moodText} />
                    </View>

                    {entry.title ? (
                      <Text style={styles.timelineCardTitle} numberOfLines={1}>
                        {entry.title}
                      </Text>
                    ) : null}
                    <Text style={styles.timelineCardExcerpt} numberOfLines={2}>
                      {entry.content}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      ) : null}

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
  modeSwitcherBar: {
    flexDirection: 'row',
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xs,
    gap: SPACING.xs,
  },
  modeTab: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xs,
    borderRadius: BORDER_RADIUS.lg,
  },
  modeTabActive: {
    backgroundColor: BRAND_PALETTE.deepNavy,
  },
  modeTabText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
    textAlign: 'center',
  },
  modeTabTextActive: {
    color: BRAND_PALETTE.warmBeige,
  },
  notebookStack: {
    gap: SPACING.md,
  },
  notebookSheet: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1.5,
    borderColor: BRAND_PALETTE.warmBeige,
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  notebookMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  notebookDateStamp: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.inkMuted,
    textTransform: 'uppercase',
  },
  encryptionTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: BRAND_PALETTE.warmBeige,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.pill,
  },
  encryptionTagText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    fontSize: 9,
    color: BRAND_PALETTE.deepNavy,
  },
  notebookTitleInput: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
    paddingVertical: SPACING.xs,
  },
  notebookDivider: {
    height: 1,
    backgroundColor: BRAND_PALETTE.warmBeige,
  },
  notebookBodyInput: {
    ...TYPOGRAPHY_SCALE.bodyLarge,
    color: BRAND_PALETTE.deepNavy,
    minHeight: 168,
    textAlignVertical: 'top',
  },
  optionalLabel: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
  },
  moodPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  moodSelectChip: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: BORDER_RADIUS.pill,
    borderWidth: 1.5,
    borderColor: 'rgba(10, 37, 64, 0.12)',
    backgroundColor: BRAND_PALETTE.sandMuted,
  },
  moodSelectChipActive: {
    backgroundColor: BRAND_PALETTE.deepNavy,
    borderColor: BRAND_PALETTE.deepNavy,
  },
  moodSelectEmoji: {
    fontSize: 16,
  },
  moodSelectLabel: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
    flexShrink: 1,
  },
  moodSelectLabelActive: {
    color: BRAND_PALETTE.warmBeige,
  },
  editorBottomActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  savePrimaryFlex: {
    flex: 1,
  },
  voiceStudioStack: {
    gap: SPACING.md,
  },
  voiceTopBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  voskChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(248, 247, 244, 0.12)',
    paddingHorizontal: SPACING.md,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.pill,
  },
  voskChipText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.warmBeige,
    fontSize: 10,
  },
  voiceClockText: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.warmBeige,
  },
  waveformVisualizerBox: {
    height: 92,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    marginVertical: SPACING.sm,
  },
  waveBar: {
    width: 6,
    borderRadius: 3,
  },
  voiceInstructionText: {
    ...TYPOGRAPHY_SCALE.secondary,
    color: BRAND_PALETTE.warmBeige,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
  voiceControlsStack: {
    gap: SPACING.sm,
  },
  voiceRowControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  cardHeading: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
  },
  timelineStack: {
    gap: SPACING.md,
  },
  filterPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  filterChip: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.pill,
  },
  filterChipActive: {
    backgroundColor: BRAND_PALETTE.deepNavy,
  },
  filterChipText: {
    ...TYPOGRAPHY_SCALE.smallLabel,
    color: BRAND_PALETTE.deepNavy,
  },
  filterChipTextActive: {
    color: BRAND_PALETTE.warmBeige,
  },
  entriesList: {
    gap: SPACING.sm,
  },
  timelineEntryCard: {
    backgroundColor: BRAND_PALETTE.warmBeige,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: BRAND_PALETTE.warmBeige,
    padding: SPACING.lg,
    gap: 6,
  },
  timelineCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timelineTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timelineDateText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.inkMuted,
  },
  timelineCardTitle: {
    ...TYPOGRAPHY_SCALE.cardTitle,
    color: BRAND_PALETTE.deepNavy,
  },
  timelineCardExcerpt: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
    opacity: 0.85,
  },
  detailHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailDateText: {
    ...TYPOGRAPHY_SCALE.caption,
    color: BRAND_PALETTE.inkMuted,
  },
  detailHeading: {
    ...TYPOGRAPHY_SCALE.sectionHeading,
    color: BRAND_PALETTE.deepNavy,
  },
  detailBodyText: {
    ...TYPOGRAPHY_SCALE.bodyLarge,
    color: BRAND_PALETTE.deepNavy,
    marginVertical: SPACING.sm,
  },
  audioMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  audioMetaLabel: {
    ...TYPOGRAPHY_SCALE.label,
    color: BRAND_PALETTE.deepNavy,
  },
  confirmPromptText: {
    ...TYPOGRAPHY_SCALE.body,
    color: BRAND_PALETTE.deepNavy,
  },
  detailActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
});
