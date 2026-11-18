/**
 * Application State & Live Domain Services Runtime for Mwizerwa AI.
 *
 * Connects every UI screen directly to the real local encrypted repository,
 * voice journaling engine, deterministic mock sentiment adapter, PDF report builder,
 * biometric lock manager, and emergency 114 service.
 */

import { InMemorySecureKeyStore, KeyLifecycleManager } from '../core/security/keyManager.ts';
import { EncryptedDatabaseConnection } from '../database/connection/encryptedDatabase.ts';
import {
  LocalJournalRepository,
  type CreateJournalInput,
  type JournalEntryRecord,
} from '../database/repositories/journalRepository.ts';
import { BiometricLockService } from '../features/authentication/biometricAuthService.ts';
import {
  createLocalCommunityPost,
  SEEDED_COMMUNITY_POSTS,
  type CommunityPost,
} from '../features/community/communityFeedService.ts';
import {
  formatConversationJournalContent,
  toExerciseRecommendation,
} from '../features/conversation/conversationService.ts';
import {
  createConversationId,
  type ConversationMessage,
  type ConversationMessageSource,
} from '../features/conversation/conversationTypes.ts';
import { EmergencySupportService } from '../features/emergency-support/emergencySupportService.ts';
import { TherapistDirectoryService } from '../features/therapist-directory/therapistDirectoryService.ts';
import {
  getDictionary,
  type SupportedLanguage,
  type TranslationDictionary,
} from '../localization/index.ts';
import { CompanionApiClient } from '../services/api/companionApiClient.ts';
import { PlaceholderConversationResponder } from '../services/ai/placeholderConversationResponder.ts';
import {
  DeterministicMockSentimentAnalyzer,
  type SentimentLabel,
} from '../services/ai/sentimentAnalyzer.ts';
import {
  PlaceholderSpeechToText,
  PlaceholderTextToSpeech,
} from '../services/audio/speechInterface.ts';
import { VoiceJournalService } from '../services/audio/voiceRecorderService.ts';
import { WeeklyPdfReportService } from '../services/export/weeklyPdfReportService.ts';

export interface AppGlobalState {
  readonly language: SupportedLanguage;
  readonly isOnboardingCompleted: boolean;
  readonly isSessionLocked: boolean;
  readonly isOfflineMode: boolean;
  readonly isEmergencyModalVisible: boolean;
  readonly e2eeBackupOptIn: boolean;
  readonly biometricEnabled: boolean;
  readonly inactivityTimeoutSeconds: number;
  readonly todayQuickMood: SentimentLabel | null;
  readonly entries: readonly JournalEntryRecord[];
  readonly isDbReady: boolean;
  readonly conversationSessionId: string;
  readonly conversationJournalEntryId: string | null;
  readonly conversationMessages: readonly ConversationMessage[];
  readonly isAssistantTyping: boolean;
  readonly voiceReplyEnabled: boolean;
  readonly isListening: boolean;
  readonly isSpeaking: boolean;
  readonly communityPosts: readonly CommunityPost[];
}

type StateListener = (state: AppGlobalState) => void;

export class MwizerwaAppStore {
  public readonly keyManager: KeyLifecycleManager;
  public readonly dbConnection: EncryptedDatabaseConnection;
  public readonly sentimentAnalyzer: DeterministicMockSentimentAnalyzer;
  public readonly journalRepository: LocalJournalRepository;
  public readonly voiceService: VoiceJournalService;
  public readonly pdfReportService: WeeklyPdfReportService;
  public readonly therapistDirectory: TherapistDirectoryService;
  public readonly emergencyService: EmergencySupportService;
  public readonly biometricService: BiometricLockService;
  public readonly conversationResponder: PlaceholderConversationResponder;
  public readonly speechToText: PlaceholderSpeechToText;
  public readonly textToSpeech: PlaceholderTextToSpeech;
  public readonly companionApi: CompanionApiClient;

  private state: AppGlobalState = {
    language: 'rw',
    isOnboardingCompleted: false,
    isSessionLocked: false,
    isOfflineMode: false,
    isEmergencyModalVisible: false,
    e2eeBackupOptIn: false,
    biometricEnabled: true,
    inactivityTimeoutSeconds: 120,
    todayQuickMood: null,
    entries: [],
    isDbReady: false,
    conversationSessionId: createConversationId('convo'),
    conversationJournalEntryId: null,
    conversationMessages: [],
    isAssistantTyping: false,
    voiceReplyEnabled: false,
    isListening: false,
    isSpeaking: false,
    communityPosts: SEEDED_COMMUNITY_POSTS,
  };

  private readonly listeners = new Set<StateListener>();
  private initPromise: Promise<void> | null = null;

  constructor() {
    const secureStore = new InMemorySecureKeyStore();
    this.keyManager = new KeyLifecycleManager(secureStore, true);
    this.dbConnection = new EncryptedDatabaseConnection(this.keyManager);
    this.sentimentAnalyzer = new DeterministicMockSentimentAnalyzer();
    this.journalRepository = new LocalJournalRepository(
      this.dbConnection,
      this.sentimentAnalyzer,
    );
    this.voiceService = new VoiceJournalService({
      keyManager: this.keyManager,
      journalRepo: this.journalRepository,
    });
    this.pdfReportService = new WeeklyPdfReportService();
    this.therapistDirectory = new TherapistDirectoryService();
    this.emergencyService = new EmergencySupportService();
    this.biometricService = new BiometricLockService(this.keyManager);
    this.conversationResponder = new PlaceholderConversationResponder();
    this.speechToText = new PlaceholderSpeechToText();
    this.textToSpeech = new PlaceholderTextToSpeech();
    // Offline-first: leave transport null until the AI/backend engineer injects FetchHttpTransport.
    this.companionApi = new CompanionApiClient({
      baseUrl: 'https://api.mwizerwa.rw',
      transport: null,
    });
  }

  public async ensureInitialized(): Promise<void> {
    if (this.state.isDbReady) {
      return;
    }
    if (!this.initPromise) {
      this.initPromise = (async () => {
        await this.dbConnection.initialize();
        const currentEntries = await this.journalRepository.listEntries({
          includeDrafts: true,
        });
        this.state = {
          ...this.state,
          entries: currentEntries,
          isDbReady: true,
        };
        this.emit();
      })();
    }
    await this.initPromise;
  }

  public getState(): AppGlobalState {
    return this.state;
  }

  public getTranslations(): TranslationDictionary {
    return getDictionary(this.state.language);
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  public setLanguage(language: SupportedLanguage): void {
    this.state = { ...this.state, language };
    this.emit();
  }

  public completeOnboarding(): void {
    this.state = { ...this.state, isOnboardingCompleted: true };
    this.emit();
  }

  public setSessionLocked(locked: boolean): void {
    if (locked) {
      this.keyManager.lockSession();
    } else {
      this.keyManager.unlockSession();
    }
    this.state = { ...this.state, isSessionLocked: locked };
    this.emit();
  }

  public setOfflineMode(isOffline: boolean): void {
    this.state = { ...this.state, isOfflineMode: isOffline };
    this.emit();
  }

  public setEmergencyModalVisible(visible: boolean): void {
    this.state = { ...this.state, isEmergencyModalVisible: visible };
    this.emit();
  }

  public setE2eeBackupOptIn(enabled: boolean): void {
    this.state = { ...this.state, e2eeBackupOptIn: enabled };
    this.emit();
  }

  public setBiometricEnabled(enabled: boolean): void {
    this.state = { ...this.state, biometricEnabled: enabled };
    void this.biometricService.configureBiometricLock(enabled);
    this.emit();
  }

  public setInactivityTimeoutSeconds(seconds: number): void {
    this.biometricService.setInactivityTimeoutMs(seconds * 1000);
    this.state = { ...this.state, inactivityTimeoutSeconds: seconds };
    this.emit();
  }

  public setTodayQuickMood(mood: SentimentLabel | null): void {
    this.state = { ...this.state, todayQuickMood: mood };
    this.emit();
  }

  public async refreshEntries(): Promise<readonly JournalEntryRecord[]> {
    await this.ensureInitialized();
    const list = await this.journalRepository.listEntries({ includeDrafts: true });
    this.state = { ...this.state, entries: list };
    this.emit();
    return list;
  }

  public async createJournalEntry(input: CreateJournalInput): Promise<JournalEntryRecord> {
    await this.ensureInitialized();
    const created = await this.journalRepository.createEntry(input);
    await this.refreshEntries();
    return created;
  }

  public async updateJournalEntry(
    id: string,
    updates: {
      title?: string;
      content?: string;
      userMoodTag?: SentimentLabel | null;
      isDraft?: boolean;
    },
  ): Promise<JournalEntryRecord> {
    await this.ensureInitialized();
    const updated = await this.journalRepository.updateEntry(id, updates);
    await this.refreshEntries();
    return updated;
  }

  public async deleteJournalEntry(id: string): Promise<boolean> {
    await this.ensureInitialized();
    const ok = await this.journalRepository.deleteEntry(id);
    await this.refreshEntries();
    return ok;
  }

  public async deleteVoiceAudioIndependently(recordingId: string): Promise<{
    audioDeleted: boolean;
    journalEntryPreserved: boolean;
  }> {
    await this.ensureInitialized();
    const res = await this.journalRepository.deleteAudioRecordingIndependently(recordingId);
    await this.refreshEntries();
    return res;
  }

  public async wipeAllLocalJournalData(): Promise<void> {
    await this.ensureInitialized();
    const all = await this.journalRepository.listEntries({ includeDrafts: true, limit: 1000 });
    for (const item of all) {
      await this.journalRepository.deleteEntry(item.id);
    }
    this.state = {
      ...this.state,
      entries: [],
      todayQuickMood: null,
      conversationMessages: [],
      conversationJournalEntryId: null,
      conversationSessionId: createConversationId('convo'),
    };
    this.emit();
  }

  public setVoiceReplyEnabled(enabled: boolean): void {
    if (!enabled) {
      this.textToSpeech.stop();
    }
    this.state = {
      ...this.state,
      voiceReplyEnabled: enabled,
      isSpeaking: enabled ? this.state.isSpeaking : false,
    };
    this.emit();
  }

  public startNewConversation(): void {
    this.textToSpeech.stop();
    this.speechToText.cancel();
    this.state = {
      ...this.state,
      conversationSessionId: createConversationId('convo'),
      conversationJournalEntryId: null,
      conversationMessages: [],
      isAssistantTyping: false,
      isListening: false,
      isSpeaking: false,
    };
    this.emit();
  }

  public addLocalCommunityPost(body: string): CommunityPost {
    const post = createLocalCommunityPost({
      body,
      language: this.state.language,
    });
    this.state = {
      ...this.state,
      communityPosts: [post, ...this.state.communityPosts],
    };
    this.emit();
    return post;
  }

  public async startVoiceCapture(): Promise<void> {
    await this.speechToText.start(this.state.language);
    this.state = { ...this.state, isListening: true };
    this.emit();
  }

  public async stopVoiceCapture(): Promise<{ transcript: string; isPlaceholder: boolean }> {
    const result = await this.speechToText.stop();
    this.state = { ...this.state, isListening: false };
    this.emit();
    return {
      transcript: result.transcript,
      isPlaceholder: result.isPlaceholder,
    };
  }

  public cancelVoiceCapture(): void {
    this.speechToText.cancel();
    this.state = { ...this.state, isListening: false };
    this.emit();
  }

  public async sendConversationMessage(
    rawText: string,
    source: ConversationMessageSource = 'typed',
  ): Promise<ConversationMessage | null> {
    const content = rawText.trim();
    if (content.length === 0) {
      return null;
    }

    const userMessage: ConversationMessage = {
      id: createConversationId('msg'),
      role: 'user',
      content,
      createdAt: new Date().toISOString(),
      status: 'ready',
      source,
      recommendation: null,
      sentimentPlaceholder: null,
      isPlaceholderReply: false,
    };

    this.state = {
      ...this.state,
      conversationMessages: [...this.state.conversationMessages, userMessage],
      isAssistantTyping: true,
    };
    this.emit();

    try {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 220);
      });
      const reply = await this.conversationResponder.respond({
        message: content,
        language: this.state.language,
        sessionId: this.state.conversationSessionId,
        history: this.state.conversationMessages,
      });

      const assistantMessage: ConversationMessage = {
        id: createConversationId('msg'),
        role: 'assistant',
        content: reply.replyText,
        createdAt: new Date().toISOString(),
        status: 'ready',
        source,
        recommendation: toExerciseRecommendation(reply.recommendedExercise),
        sentimentPlaceholder: reply.sentimentPlaceholder,
        isPlaceholderReply: reply.isPlaceholder,
      };

      const nextMessages = [...this.state.conversationMessages, assistantMessage];
      this.state = {
        ...this.state,
        conversationMessages: nextMessages,
        isAssistantTyping: false,
      };
      this.emit();

      await this.persistConversationToJournal(nextMessages, reply.sentimentPlaceholder);

      if (this.state.voiceReplyEnabled) {
        this.state = { ...this.state, isSpeaking: true };
        this.emit();
        try {
          await this.textToSpeech.speak(assistantMessage.content, this.state.language);
        } finally {
          this.state = { ...this.state, isSpeaking: false };
          this.emit();
        }
      }

      return assistantMessage;
    } catch {
      this.state = { ...this.state, isAssistantTyping: false };
      this.emit();
      return null;
    }
  }

  private async persistConversationToJournal(
    messages: readonly ConversationMessage[],
    sentimentPlaceholder: SentimentLabel,
  ): Promise<void> {
    const dict = this.getTranslations();
    const content = formatConversationJournalContent({
      messages,
      userLabel: dict.conversation.userLabel,
      assistantLabel: dict.conversation.assistantLabel,
    });
    if (!content) {
      return;
    }

    try {
      if (this.state.conversationJournalEntryId) {
        await this.updateJournalEntry(this.state.conversationJournalEntryId, {
          title: dict.conversation.journalTitle,
          content,
          userMoodTag: sentimentPlaceholder,
          isDraft: false,
        });
      } else {
        const created = await this.createJournalEntry({
          entryType: 'text',
          title: dict.conversation.journalTitle,
          content,
          language: this.state.language,
          userMoodTag: sentimentPlaceholder,
        });
        this.state = {
          ...this.state,
          conversationJournalEntryId: created.id,
        };
        this.emit();
        void this.companionApi
          .acknowledgeJournalSave({
            clientEntryId: created.id,
            language: this.state.language,
            entryType: 'text',
          })
          .catch(() => undefined);
      }
    } catch {
      // Journal persistence must never block the visible conversation.
    }
  }
}

export const globalAppStore = new MwizerwaAppStore();
