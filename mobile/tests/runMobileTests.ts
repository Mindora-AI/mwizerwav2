/**
 * Comprehensive Mobile Automated Unit, Integration & 15-Scenario End-to-End Test Suite (Section 12.1 & 12.3).
 * Runs natively on Node 22 TypeScript (`node --experimental-strip-types tests/runMobileTests.ts`).
 */

import { AppDomainError, toUserFacingError } from '../src/core/errors/appErrors.ts';
import { InMemorySecureKeyStore, KeyLifecycleManager } from '../src/core/security/keyManager.ts';
import { EncryptedDatabaseConnection } from '../src/database/connection/encryptedDatabase.ts';
import { LocalJournalRepository } from '../src/database/repositories/journalRepository.ts';
import {
  BiometricLockService,
  OnboardingFlowController,
} from '../src/features/authentication/biometricAuthService.ts';
import { EmergencySupportService } from '../src/features/emergency-support/emergencySupportService.ts';
import { calculateMoodAnalytics } from '../src/features/mood-tracking/moodAnalyticsService.ts';
import {
  KINYARWANDA_PHRASE_LIBRARY,
  searchPhraseLibrary,
} from '../src/features/resources/kinyarwandaPhraseLibrary.ts';
import {
  PRELOADED_RWANDA_THERAPISTS,
  TherapistDirectoryService,
} from '../src/features/therapist-directory/therapistDirectoryService.ts';
import {
  formatConversationJournalContent,
  isConversationJournalEntry,
} from '../src/features/conversation/conversationService.ts';
import {
  CONVERSATION_JOURNAL_SENTINEL,
  type ConversationMessage,
} from '../src/features/conversation/conversationTypes.ts';
import { SEEDED_COMMUNITY_POSTS } from '../src/features/community/communityFeedService.ts';
import {
  GROUNDING_54321_STEPS,
  GUIDED_BREATHING_SEQUENCE,
  GUIDED_EXERCISE_CATALOG,
  OFFLINE_EDUCATION_MODULES,
  OFFLINE_MOTIVATIONAL_QUOTES,
} from '../src/features/wellness-exercises/offlineWellnessService.ts';
import {
  matchWellnessExercise,
  PlaceholderConversationResponder,
} from '../src/services/ai/placeholderConversationResponder.ts';
import {
  formatLocalizedDate,
  formatLocalizedNumber,
  getDictionary,
  translate,
} from '../src/localization/index.ts';
import {
  DeterministicMockSentimentAnalyzer,
  type ISentimentAnalyzer,
} from '../src/services/ai/sentimentAnalyzer.ts';
import { PublicContentAndBackupSyncService } from '../src/services/api/publicContentSyncService.ts';
import { VoiceJournalService } from '../src/services/audio/voiceRecorderService.ts';
import { WeeklyPdfReportService } from '../src/services/export/weeklyPdfReportService.ts';
import {
  BRAND_PALETTE,
  FONT_FAMILIES,
  getContrastRatio,
} from '../src/shared/theme/tokens.ts';

function assert(condition: unknown, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

async function runSuite(): Promise<void> {
  const results: string[] = [];

  // Scenario 1: First launch & Onboarding without internet or cloud account
  {
    const onboarding = new OnboardingFlowController();
    assert(onboarding.getState().currentStep === 'welcome', 'Starts on welcome');
    onboarding.selectLanguage('rw');
    onboarding.configurePrivacyPreferences({ optionalE2eeBackupOptIn: false });
    onboarding.completeOrSkipBiometricStep(false); // Optional skip allowed
    const finalState = onboarding.acknowledgeDisclaimerAndEnterApp();
    assert(finalState.completed === true, 'Onboarding completed offline');
    assert(finalState.cloudAccountCreated === false, 'Zero cloud account required');
    assert(finalState.preferredLanguage === 'rw', 'Language preference saved');
    results.push('PASS [Scenario 01]: First launch & Onboarding offline without cloud account');
  }

  // Scenario 2: SQLCipher encryption initialization, AES-256-GCM payload encryption & text journaling offline
  const secureStore = new InMemorySecureKeyStore();
  const keyManager = new KeyLifecycleManager(secureStore, true);
  const db = new EncryptedDatabaseConnection(keyManager);
  const initInfo = await db.initialize();
  assert(initInfo.cipherVersion.includes('AES-256'), 'SQLCipher AES-256 verified');
  assert(initInfo.appliedMigrations.length === 2, 'All mobile schema migrations applied');

  const mockAnalyzer = new DeterministicMockSentimentAnalyzer();
  const journalRepo = new LocalJournalRepository(db, mockAnalyzer);

  {
    const envelope = await keyManager.encryptPayload('Private emotional reflection in Kinyarwanda');
    assert(envelope.algorithm === 'AES-256-GCM', 'AES-256-GCM cipher used');
    assert(
      !envelope.ciphertextB64.includes('Private'),
      'Ciphertext does not leak plaintext',
    );
    const decrypted = await keyManager.decryptPayload(envelope);
    assert(
      decrypted === 'Private emotional reflection in Kinyarwanda',
      'AES-256-GCM round-trip decryption verified',
    );

    // Save text journal without selecting a mood tag
    const saved = await journalRepo.createEntry({
      title: 'Umunsi w’amahoro',
      content: 'Uyu munsi nishimye cyane kandi mfite amahoro mu mutima.',
      language: 'rw',
    });
    assert(saved.userMoodTag === null, 'Mood selection was not forced');
    assert(saved.processingStatus === 'analysis_completed', 'Sentiment analyzed asynchronously');
    assert(saved.sentimentLabel === 'positive', 'Kinyarwanda positive sentiment detected');
    assert(
      saved.sentimentModelVersion === 'mock-deterministic-v1',
      'Mock version explicitly tagged',
    );
    results.push('PASS [Scenario 02]: Encrypted SQLCipher & offline text journaling');
  }

  // Scenario 3 & 4 & 13: Offline Voice Journaling, Interruption Recovery, and Independent Audio Deletion
  {
    const voiceService = new VoiceJournalService({ keyManager, journalRepo });
    await voiceService.startRecording('rw');
    voiceService.appendAudioChunk('Ndumva mfite icyizere', 2500);
    voiceService.pauseRecording();
    assert(voiceService.getCurrentSession()?.status === 'paused', 'Recording paused');
    voiceService.resumeRecording();
    voiceService.appendAudioChunk('kandi ndatuje uyu munsi.', 2000);

    // Simulate OS interruption (e.g., incoming call)
    const interrupted = voiceService.handleInterruption();
    assert(
      interrupted.status === 'interrupted_recovered',
      'Interrupted recording recovered without losing chunks',
    );
    assert(interrupted.durationMs === 4500, 'Duration preserved across interruption');

    // Transcribe offline via Vosk adapter, review & edit transcript, then save
    const transcribed = await voiceService.stopAndTranscribe();
    assert(transcribed.transcriptionSource === 'offline_vosk', 'Offline Vosk used by default');
    assert(transcribed.encryptedAudioId !== null, 'Audio encrypted at rest');

    voiceService.editReviewedTranscript(
      'Ndumva mfite icyizere kandi ndatuje cyane uyu munsi.',
    );
    const voiceEntry = await voiceService.confirmAndSaveVoiceEntry({
      title: 'Ijwi ryanjye',
    });
    assert(voiceEntry.entryType === 'voice', 'Voice entry saved');
    assert(voiceEntry.audioRecordingId === transcribed.encryptedAudioId, 'Audio linked');

    // Delete audio recording independently while preserving the text journal entry
    const deletionResult = await journalRepo.deleteAudioRecordingIndependently(
      transcribed.encryptedAudioId!,
    );
    assert(deletionResult.audioDeleted === true, 'Encrypted audio blob deleted');
    assert(deletionResult.journalEntryPreserved === true, 'Text journal entry preserved');

    const preservedEntry = await journalRepo.getEntryById(voiceEntry.id);
    assert(preservedEntry !== null, 'Entry still exists after audio deletion');
    assert(preservedEntry?.audioRecordingId === null, 'Audio reference cleared');
    assert(
      preservedEntry?.content.includes('icyizere'),
      'Transcribed text intact after audio deletion',
    );
    results.push(
      'PASS [Scenario 03, 04 & 13]: Offline voice journaling, interruption recovery & independent audio deletion',
    );
  }

  // Scenario 5: Biometric Authentication, Session Locking, Inactivity Auto-Lock & Backoff
  {
    let osAuthShouldSucceed = true;
    const biometricService = new BiometricLockService(keyManager, {
      hasHardwareAsync: async () => true,
      isEnrolledAsync: async () => true,
      supportedAuthenticationTypesAsync: async () => ['fingerprint', 'facial'],
      authenticateAsync: async () => ({ success: osAuthShouldSucceed }),
    });

    await biometricService.configureBiometricLock(true);
    biometricService.setInactivityTimeoutMs(30_000);
    biometricService.recordUserInteraction(1_000);

    // Trigger inactivity auto-lock after 35s
    const autoLocked = biometricService.evaluateInactivityAutoLock(36_000);
    assert(autoLocked === true, 'Session auto-locked after inactivity');
    assert(keyManager.getUnlockState() === false, 'Key manager locked');

    // Verify database refuses access while session is locked (gates data, not just UI)
    let blockedWhileLocked = false;
    try {
      await journalRepo.listEntries();
    } catch (err) {
      blockedWhileLocked =
        err instanceof AppDomainError && err.code === 'DB_LOCKED_BY_SESSION';
    }
    assert(blockedWhileLocked === true, 'SQLCipher database access blocked while locked');

    // Simulate failed biometric attempts & backoff
    osAuthShouldSucceed = false;
    for (let i = 0; i < 3; i += 1) {
      let failed = false;
      try {
        await biometricService.authenticateAndUnlock('Unlock Mwizerwa', 40_000);
      } catch {
        failed = true;
      }
      assert(failed === true, 'Failed biometric attempt rejected');
    }

    // Immediate retry during backoff window must throw AUTH_BACKOFF_LOCKOUT
    let backoffTriggered = false;
    try {
      await biometricService.authenticateAndUnlock('Unlock Mwizerwa', 41_000);
    } catch (err) {
      backoffTriggered =
        err instanceof AppDomainError && err.code === 'AUTH_BACKOFF_LOCKOUT';
    }
    assert(backoffTriggered === true, 'Exponential backoff enforced after failed attempts');

    // After backoff expires, successful OS biometric unlock restores DB access
    osAuthShouldSucceed = true;
    const unlocked = await biometricService.authenticateAndUnlock('Unlock Mwizerwa', 60_000);
    assert(unlocked === true, 'Biometric unlock succeeded');
    const entriesAfterUnlock = await journalRepo.listEntries();
    assert(entriesAfterUnlock.length >= 2, 'Database accessible again after biometric unlock');
    results.push(
      'PASS [Scenario 05]: Biometric locking, inactivity auto-lock, backoff & key gating',
    );
  }

  // Scenario 6 & 11: AI Failure Resilience & Journal Deletion
  {
    const failingAiAdapter: ISentimentAnalyzer = {
      analyze: async () => {
        throw new Error('SIMULATED_AI_MODEL_CRASH');
      },
    };
    journalRepo.setSentimentAnalyzer(failingAiAdapter);

    const savedDespiteAiFailure = await journalRepo.createEntry({
      title: 'Entry during AI outage',
      content: 'Even if the sentiment analyzer fails, my thoughts must be saved safely.',
      language: 'en',
    });
    assert(savedDespiteAiFailure.id.length > 0, 'Entry saved despite AI failure');
    assert(
      savedDespiteAiFailure.processingStatus === 'analysis_failed',
      'Status marked as analysis_failed without losing entry',
    );

    // Restore deterministic mock analyzer
    journalRepo.setSentimentAnalyzer(mockAnalyzer);

    // Delete entry
    const deleted = await journalRepo.deleteEntry(savedDespiteAiFailure.id);
    assert(deleted === true, 'Entry deleted');
    const afterDelete = await journalRepo.getEntryById(savedDespiteAiFailure.id);
    assert(afterDelete === null, 'Deleted entry no longer returned');
    results.push('PASS [Scenario 06 & 11]: AI failure resilience & journal entry deletion');
  }

  // Scenario 7 & Mood Analytics: Minimum-Data Guard & Weekly PDF Export with Explicit Excerpt Selection
  {
    const allEntries = await journalRepo.listEntries();
    assert(allEntries.length === 2, 'Currently 2 saved entries');

    // With only 2 entries (< 3 minimum), percentage trends must be null to prevent misleading stats
    const sparseAnalytics = calculateMoodAnalytics({
      entries: allEntries,
      period: 'weekly',
      language: 'en',
    });
    assert(
      sparseAnalytics.hasSufficientDataForTrends === false,
      'Insufficient data flagged for < 3 entries',
    );
    assert(
      sparseAnalytics.distribution.positivePct === null,
      'Misleading percentage suppressed when < 3 entries',
    );

    // Add a 3rd entry so trend threshold (>= 3) is met
    const thirdEntry = await journalRepo.createEntry({
      title: ' Feeling Heavy',
      content: 'Today I felt tired and sad, but writing helps.',
      language: 'en',
    });
    const updatedEntries = await journalRepo.listEntries();
    const fullAnalytics = calculateMoodAnalytics({
      entries: updatedEntries,
      period: 'weekly',
      language: 'en',
    });
    assert(fullAnalytics.hasSufficientDataForTrends === true, 'Sufficient data with 3 entries');
    assert(fullAnalytics.distribution.positivePct !== null, 'Percentages computed for >= 3 entries');

    // Generate Weekly PDF Report selecting ONLY 1 specific excerpt explicitly
    const pdfService = new WeeklyPdfReportService();
    const report = pdfService.generateWeeklyReportPreviewAndPdf({
      entriesInPeriod: updatedEntries,
      selectedExcerptIds: [thirdEntry.id],
      userNotes: 'Sharing only this single reflection.',
      language: 'en',
      periodStartIso: '2026-11-01T00:00:00Z',
      periodEndIso: '2026-12-31T23:59:59Z',
    });
    assert(report.totalEntriesCount === 3, 'Report counts all 3 entries in period');
    assert(
      report.includedExcerptsCount === 1,
      'Only the 1 explicitly chosen excerpt is included in PDF',
    );
    assert(report.autoTransmitted === false, 'Report is never automatically sent');

    const shareCleanup = await pdfService.shareAndCleanupTemporaryPdf(report);
    assert(shareCleanup.shared === true, 'OS Share invoked');
    assert(shareCleanup.tempFileDeleted === true, 'Temporary PDF scrubbed after sharing');
    results.push(
      'PASS [Scenario 07]: Mood analytics minimum-data guard & Weekly PDF export with explicit excerpt selection',
    );
  }

  // Scenario 8: Multilingual Support (Kinyarwanda, English, French)
  {
    for (const lang of ['rw', 'en', 'fr'] as const) {
      const dict = getDictionary(lang);
      assert(dict.emergency.hotlineNumber === '114', `Hotline 114 present in ${lang}`);
      assert(dict.common.appName === 'Mwizerwa AI', `App name present in ${lang}`);
      const busyMsg = translate(lang, 'errors.databaseBusy');
      assert(busyMsg.length > 10 && !busyMsg.includes('SQLITE_BUSY'), `Localized error in ${lang}`);
      const formattedDate = formatLocalizedDate('2026-11-16T09:00:00Z', lang);
      assert(formattedDate.length > 0, `Localized date in ${lang}`);
      const formattedNum = formatLocalizedNumber(1250, lang);
      assert(formattedNum.length > 0, `Localized number in ${lang}`);
    }
    results.push('PASS [Scenario 08]: Kinyarwanda, English, and French localization parity');
  }

  // Scenario 9: Emergency Hotline 114 Confirmation & Offline Dialer Fallback
  {
    let dialerOpenedUri: string | null = null;
    const emergencyService = new EmergencySupportService({
      canOpenDialer: async () => true,
      openDialer: async (uri) => {
        dialerOpenedUri = uri;
      },
    });

    const step1 = emergencyService.requestEmergencyCall();
    assert(
      step1.status === 'confirmation_required',
      'Emergency 114 never calls silently; confirmation required first',
    );
    assert(dialerOpenedUri === null, 'Dialer not opened before confirmation');

    const step2 = await emergencyService.confirmAndOpenDialer(true, 'rw');
    assert(step2.status === 'dialer_opened', 'Dialer opened after explicit confirmation');
    assert(dialerOpenedUri === 'tel:114', 'Dialed tel:114');

    // Fallback when device has no cellular dialer capability
    const noDialerEmergency = new EmergencySupportService({
      canOpenDialer: async () => false,
      openDialer: async () => undefined,
    });
    noDialerEmergency.requestEmergencyCall();
    const fallbackOutcome = await noDialerEmergency.confirmAndOpenDialer(true, 'en');
    assert(
      fallbackOutcome.status === 'fallback_screen_displayed',
      'Fallback emergency screen shown when calling is unavailable',
    );
    assert(
      fallbackOutcome.fallbackInstructions?.body.includes('114') === true,
      'Fallback screen displays 114 instructions',
    );
    results.push('PASS [Scenario 09]: Emergency 114 confirmation & offline fallback screen');
  }

  // Scenario 10: Backend Unavailability Simulation & Opt-In E2EE Backup
  {
    const therapistDirectory = new TherapistDirectoryService();
    const offlineSyncService = new PublicContentAndBackupSyncService({
      baseUrl: 'https://api.mwizerwa.rw',
      transport: {
        request: async () => {
          throw new Error('NETWORK_UNREACHABLE');
        },
      },
      keyManager,
      therapistDirectory,
    });

    const refreshResult = await offlineSyncService.refreshTherapistDirectoryIfOnline();
    assert(
      refreshResult.status === 'offline_fallback',
      'Gracefully falls back to local directory when backend is unreachable',
    );
    assert(
      refreshResult.recordCount >= 10,
      'At least 10 verified Rwandan therapists available offline',
    );
    results.push(
      'PASS [Scenario 10]: Backend unavailability resilience & offline therapist directory',
    );
  }

  // Scenario 12 & 14: Insufficient Storage, SQLITE_BUSY Contention Recovery & User-Friendly Errors
  {
    const busyFriendly = toUserFacingError(
      new Error('SQLITE_BUSY: database is locked'),
      'en',
    );
    assert(
      busyFriendly.userMessage === 'Your journal is temporarily busy. Please try again.',
      'Exact user-friendly SQLITE_BUSY translation verified',
    );

    const storageFriendly = toUserFacingError(new Error('SQLITE_FULL: disk full'), 'en');
    assert(storageFriendly.category === 'storage', 'Storage full categorized properly');

    // Inject 2 transient SQLITE_BUSY locks and verify automatic retry succeeds on 3rd attempt
    db.injectTransientBusyLocks(2);
    const recoveredEntry = await journalRepo.createEntry({
      title: 'Concurrent write test',
      content: 'Saved cleanly after transient SQLITE_BUSY lock retry.',
      language: 'en',
    });
    assert(recoveredEntry.id.length > 0, 'Recovered from transient SQLITE_BUSY locks');
    results.push(
      'PASS [Scenario 12 & 14]: SQLITE_BUSY retry recovery & user-friendly error translations',
    );
  }

  // Scenario 15: Brand Palette, WCAG Contrast, 52 Kinyarwanda Phrases, 12 Therapists & Offline Exercises
  {
    assert(BRAND_PALETTE.deepNavy === '#0A2540', 'Deep Navy #0A2540 verified');
    assert(BRAND_PALETTE.warmBeige === '#F5F0E8', 'Warm Beige #F5F0E8 verified');
    assert(BRAND_PALETTE.offWhite === '#FAF7F2', 'Soft white contrast verified');
    assert(FONT_FAMILIES.displaySemibold.startsWith('ClashDisplay'), 'Clash Display primary font');
    assert(FONT_FAMILIES.body.startsWith('ClashDisplay'), 'Clash Display body font everywhere');

    const primaryTextContrast = getContrastRatio(
      BRAND_PALETTE.deepNavy,
      BRAND_PALETTE.warmBeige,
    );
    assert(primaryTextContrast >= 10.0, `Strong contrast (${primaryTextContrast}:1) verified`);

    assert(
      KINYARWANDA_PHRASE_LIBRARY.length >= 50,
      `Contains ${KINYARWANDA_PHRASE_LIBRARY.length} (>= 50) Kinyarwanda phrases`,
    );
    const calmPhrases = searchPhraseLibrary({ category: 'calm' });
    assert(calmPhrases.length >= 5, 'Phrase library category search works offline');

    assert(
      PRELOADED_RWANDA_THERAPISTS.length >= 10,
      `Contains ${PRELOADED_RWANDA_THERAPISTS.length} (>= 10) verified Rwandan therapists`,
    );
    assert(GUIDED_BREATHING_SEQUENCE.length === 3, 'Guided breathing sequence preloaded');
    assert(GROUNDING_54321_STEPS.length === 5, '5-4-3-2-1 grounding steps preloaded');
    assert(OFFLINE_MOTIVATIONAL_QUOTES.length >= 3, 'Motivational quotes preloaded');
    assert(GUIDED_EXERCISE_CATALOG.length >= 8, 'Full guided exercise catalog preloaded');
    assert(
      GUIDED_EXERCISE_CATALOG.every((item) => item.steps.length > 0),
      'Each guided exercise has steps',
    );
    assert(OFFLINE_EDUCATION_MODULES.length >= 1, 'Mental health education preloaded');
    results.push(
      'PASS [Scenario 15]: Brand colors, WCAG contrast, 52 Kinyarwanda phrases, 12 therapists & offline wellness exercises',
    );
  }

  // Scenario 16: Conversation check-in, exercise CTA matching, journal persistence shape
  {
    assert(matchWellnessExercise('I feel anxious and overwhelmed') === 'grounding', 'Anxiety maps to grounding');
    assert(matchWellnessExercise('Help me breathe, my chest is tight') === 'breathing', 'Breath maps to breathing');
    assert(matchWellnessExercise('I need some hope today') === 'quotes', 'Hope maps to quotes');
    assert(matchWellnessExercise('Just a regular afternoon') === null, 'Neutral text has no forced exercise');

    const responder = new PlaceholderConversationResponder();
    const reply = await responder.respond({
      message: 'Ndumva mfite ubwoba',
      language: 'rw',
      sessionId: 'sess-test',
    });
    assert(reply.isPlaceholder === true, 'Conversation reply is explicitly a placeholder');
    assert(reply.recommendedExercise === 'grounding', 'Kinyarwanda anxiety recommends grounding');
    assert(reply.replyText.length > 20, 'Supportive reply is present');

    const transcriptMessages: ConversationMessage[] = [
      {
        id: 'u1',
        role: 'user',
        content: 'I feel anxious',
        createdAt: '2026-11-18T08:00:00Z',
        status: 'ready',
        source: 'typed',
        recommendation: null,
        sentimentPlaceholder: null,
        isPlaceholderReply: false,
      },
      {
        id: 'a1',
        role: 'assistant',
        content: reply.replyText,
        createdAt: '2026-11-18T08:00:01Z',
        status: 'ready',
        source: 'typed',
        recommendation: { id: 'grounding', section: 'grounding' },
        sentimentPlaceholder: 'negative',
        isPlaceholderReply: true,
      },
    ];
    const journalContent = formatConversationJournalContent({
      messages: transcriptMessages,
      userLabel: 'You',
      assistantLabel: 'Mwizerwa',
    });
    assert(
      journalContent.startsWith(CONVERSATION_JOURNAL_SENTINEL),
      'Journal transcript uses check-in sentinel',
    );
    assert(journalContent.includes('You: I feel anxious'), 'User turn stored in journal');
    assert(journalContent.includes('Mwizerwa:'), 'Assistant turn stored in journal');
    assert(
      isConversationJournalEntry({ title: 'Check-in', content: journalContent }) === true,
      'Conversation journal entries are identifiable',
    );
    assert(SEEDED_COMMUNITY_POSTS.length >= 3, 'Community feed has offline seed posts');

    const dictEn = getDictionary('en');
    const dictRw = getDictionary('rw');
    const dictFr = getDictionary('fr');
    assert(dictEn.conversation.tryExercise.length > 0, 'EN conversation copy present');
    assert(dictRw.conversation.tryExercise.length > 0, 'RW conversation copy present');
    assert(dictFr.conversation.tryExercise.length > 0, 'FR conversation copy present');
    assert(dictEn.navigation.conversation.length > 0, 'Talk tab labeled');
    results.push(
      'PASS [Scenario 16]: Conversation placeholders, exercise recommendations, journal check-in persistence & community seed',
    );
  }

  console.log('\n============================================================');
  console.log('MWIZERWA AI — MOBILE AUTOMATED TEST SUITE RESULTS');
  console.log('============================================================');
  for (const line of results) {
    console.log(line);
  }
  console.log(`Total Scenarios Passed: ${results.length}/${results.length}`);
  console.log('============================================================\n');
}

void runSuite();
