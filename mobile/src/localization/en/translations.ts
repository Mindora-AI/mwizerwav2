import type { TranslationDictionary } from '../types.ts';

export const enTranslations: TranslationDictionary = {
  common: {
    appName: 'Mwizerwa AI',
    tagline: 'Your trusted offline-first emotional wellness companion',
    philosophy: "Feel. Journal. Seek help when you're ready.",
    offlineReadyBadge: 'Offline Ready',
    nonClinicalBadge: 'Non-Clinical Companion',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    retry: 'Try Again',
    continueAction: 'Continue',
    skipOptional: 'Skip for now',
    confirm: 'Confirm',
    back: 'Back',
    loading: 'Processing...',
  },
  navigation: {
    home: 'Home',
    journal: 'Journal',
    voice: 'Voice',
    insights: 'Insights',
    resources: 'Wellness',
    therapists: 'Directory',
    settings: 'Settings',
    emergency114: 'Help 114',
  },
  onboarding: {
    welcomeTitle: 'Welcome to Mwizerwa AI',
    welcomeBody:
      'Mwizerwa AI helps you express your emotions privately, understand your mood patterns, and access verified mental health resources in Rwanda.',
    howJournalingWorksTitle: 'How Journaling Works',
    howJournalingWorksBody:
      'Write or record your thoughts naturally at your own pace. Selecting a mood tag is always optional.',
    privacyProtectionTitle: 'How Your Data Is Protected',
    privacyProtectionBody:
      'Your journals and voice recordings are encrypted on your device using SQLCipher (AES-256). Nothing leaves your phone automatically.',
    offlineFirstTitle: 'Designed to Work Offline',
    offlineFirstBody:
      'Journaling, voice recording, mood insights, calming exercises, and the 114 emergency helpline work completely without internet.',
    sentimentExplanationTitle: 'What Sentiment Analysis Means',
    sentimentExplanationBody:
      'Sentiment indicators reflect general emotional tone to help you spot patterns over time. They are approximate reflections (currently using our Deterministic Mock Adapter) and never a medical diagnosis.',
    nonClinicalDisclaimerTitle: 'Not a Replacement for Professional Care',
    nonClinicalDisclaimerBody:
      'Mwizerwa AI is not a therapist or medical device. If you are in distress, call Rwanda’s toll-free 114 helpline or connect with a verified professional.',
    selectLanguagePrompt: 'Choose your preferred language',
    setupBiometricsPrompt: 'Protect your journal with Fingerprint or Face Unlock',
    enterWithoutAccountCta: 'Enter App Without an Account',
  },
  auth: {
    lockedTitle: 'Your Journal Is Locked',
    lockedSubtitle: 'Authenticate with your fingerprint or face to unlock your encrypted journal.',
    unlockWithBiometrics: 'Unlock with Biometrics',
    biometricUnavailableNotice:
      'Biometric hardware is not enrolled on this device. You can proceed with local session lock.',
    tooManyAttemptsWait: 'Too many failed attempts. Please wait a few seconds before trying again.',
  },
  journaling: {
    screenTitle: 'Personal Journal',
    newEntryTitle: 'New Journal Entry',
    titlePlaceholder: 'Entry title (optional)',
    contentPlaceholder: 'Write what is on your mind today...',
    optionalMoodLabel: 'How are you feeling? (Optional):',
    saveDraft: 'Save Draft',
    saveEntry: 'Save Entry',
    savedLocallySuccess: 'Your entry has been encrypted and saved locally.',
    searchPlaceholder: 'Search your private entries...',
    emptyStateTitle: 'Your journal is waiting',
    emptyStateBody: 'Start with a few honest words. Everything you write stays encrypted on this device.',
    deleteConfirmPrompt: 'Are you sure you want to permanently delete this entry?',
    sentimentMockBadge: 'Preview Pattern Indicator (Mock v1)',
    sentimentSkippedBadge: 'Pattern analysis skipped (Entry saved)',
    moodPositive: 'Calm / Positive',
    moodNeutral: 'Steady / Neutral',
    moodNegative: 'Heavy / Difficult',
  },
  voiceJournal: {
    screenTitle: 'Voice Journal',
    permissionPrompt:
      'Mwizerwa AI needs microphone permission to record your voice journal locally on this device.',
    startRecording: 'Start Recording',
    pauseRecording: 'Pause',
    resumeRecording: 'Resume',
    stopAndTranscribe: 'Finish & Transcribe',
    cancelRecording: 'Discard Recording',
    reviewTranscriptTitle: 'Review and edit your transcription before saving',
    offlineVoskBadge: 'Offline Speech Recognition (Vosk)',
    onlineConsentPrompt: 'Explicitly allow one-time online transcription fallback for this recording',
    deleteAudioOnlyAction: 'Delete Audio Recording Only (Keep Text)',
    audioDeletedConfirmation:
      'The encrypted audio file was permanently deleted. Your text journal entry remains saved.',
    interruptedRecoveryBanner:
      'Your recording was interrupted, and your captured audio was safely recovered.',
  },
  insights: {
    screenTitle: 'Mood Insights & Patterns',
    nonClinicalReminder:
      'Note: Sentiment trends are approximate personal reflections, not clinical assessments.',
    insufficientDataTitle: 'More entries needed for trends',
    insufficientDataBody:
      'Create at least 3 journal entries in this date range to view meaningful mood distributions without misleading statistics.',
    periodDaily: 'Daily',
    periodWeekly: 'Weekly',
    periodMonthly: 'Monthly',
    periodCustom: 'Custom Range',
    distributionHeading: 'Emotional Tone Distribution',
    activityHistoryHeading: 'Journaling Activity',
  },
  reports: {
    screenTitle: 'Weekly PDF Summary',
    selectExcerptsHeading: 'Explicitly choose which journal excerpts to include',
    explicitSelectionNotice:
      'Journal excerpts are excluded by default unless you select them below.',
    userNotesPlaceholder: 'Add personal reflection notes for this weekly report...',
    previewReportAction: 'Preview Report Before Exporting',
    sharePdfAction: 'Share or Save PDF via Device',
    neverSentAutomaticallyNotice:
      'Reports are generated locally on your phone and are never sent to counselors or third parties automatically.',
  },
  resources: {
    screenTitle: 'Wellness & Kinyarwanda Phrases',
    phraseLibraryTab: '52 Kinyarwanda Phrases',
    breathingTab: 'Breathing (4-4-6)',
    groundingTab: '5-4-3-2-1 Grounding',
    educationTab: 'Wellness Guide',
    phraseNonClinicalNotice:
      'Cultural emotional expressions offer supportive reflection and are never a medical assessment.',
    therapistDirectoryTitle: 'Verified Mental Health Professionals in Rwanda',
    lastUpdatedLabel: 'Last verified update:',
    staleVerificationNotice: 'Directory data has not been refreshed online recently.',
    directContactNotice: 'You initiate contact directly using your phone dialer or email.',
  },
  emergency: {
    buttonLabel: 'Emergency 114',
    modalTitle: 'Rwanda Mental Health Helpline (114)',
    hotlineNumber: '114',
    hotlineDescription:
      'Rwanda Biomedical Centre (RBC) toll-free 24/7 mental health and medical support line.',
    confirmCallTitle: 'Confirm Calling 114',
    confirmCallMessage: 'Would you like to open your phone dialer to call 114 now?',
    callNowConfirmAction: 'Yes, Open Dialer for 114',
    dialerUnavailableFallbackTitle: 'Phone Calling Unavailable on This Device',
    dialerUnavailableFallbackBody:
      'Please dial 114 toll-free from any phone in Rwanda, or visit your nearest District Hospital or Health Center immediately.',
  },
  errors: {
    network: 'No internet connection detected. Your journal and offline tools continue working normally.',
    databaseBusy: 'Your journal is temporarily busy. Please try again.',
    databaseGeneral: 'We could not complete that save yet, but your text is preserved. Please try again.',
    authenticationFailed: 'Biometric verification was not completed. Please try again.',
    permissionMicrophoneDenied:
      'Microphone access was denied. Enable it in device settings or use Text Journaling.',
    validationEmptyEntry: 'Please write or transcribe a few words before saving your entry.',
    audioRecordingInterrupted:
      'Recording was interrupted, but the audio captured so far was safely preserved.',
    aiAnalysisUnavailable:
      'Sentiment reflection could not run right now, but your journal entry was saved safely.',
    pdfGenerationFailed: 'We could not generate the PDF right now. Please try again.',
    storageFull:
      'Your device storage is nearly full. Consider deleting old audio recordings to free space.',
  },
};
