/**
 * Strictly typed translation dictionary contract for Kinyarwanda (rw), English (en), and French (fr).
 * Ensures zero missing translation keys across all three supported languages.
 */

export type SupportedLanguage = 'rw' | 'en' | 'fr';

export interface TranslationDictionary {
  common: {
    appName: string;
    tagline: string;
    philosophy: string;
    offlineReadyBadge: string;
    nonClinicalBadge: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    retry: string;
    continueAction: string;
    skipOptional: string;
    confirm: string;
    back: string;
    loading: string;
  };
  navigation: {
    home: string;
    journal: string;
    voice: string;
    insights: string;
    resources: string;
    therapists: string;
    settings: string;
    emergency114: string;
  };
  onboarding: {
    welcomeTitle: string;
    welcomeBody: string;
    howJournalingWorksTitle: string;
    howJournalingWorksBody: string;
    privacyProtectionTitle: string;
    privacyProtectionBody: string;
    offlineFirstTitle: string;
    offlineFirstBody: string;
    sentimentExplanationTitle: string;
    sentimentExplanationBody: string;
    nonClinicalDisclaimerTitle: string;
    nonClinicalDisclaimerBody: string;
    selectLanguagePrompt: string;
    setupBiometricsPrompt: string;
    enterWithoutAccountCta: string;
  };
  auth: {
    lockedTitle: string;
    lockedSubtitle: string;
    unlockWithBiometrics: string;
    biometricUnavailableNotice: string;
    tooManyAttemptsWait: string;
  };
  journaling: {
    screenTitle: string;
    newEntryTitle: string;
    titlePlaceholder: string;
    contentPlaceholder: string;
    optionalMoodLabel: string;
    saveDraft: string;
    saveEntry: string;
    savedLocallySuccess: string;
    searchPlaceholder: string;
    emptyStateTitle: string;
    emptyStateBody: string;
    deleteConfirmPrompt: string;
    sentimentMockBadge: string;
    sentimentSkippedBadge: string;
    moodPositive: string;
    moodNeutral: string;
    moodNegative: string;
  };
  voiceJournal: {
    screenTitle: string;
    permissionPrompt: string;
    startRecording: string;
    pauseRecording: string;
    resumeRecording: string;
    stopAndTranscribe: string;
    cancelRecording: string;
    reviewTranscriptTitle: string;
    offlineVoskBadge: string;
    onlineConsentPrompt: string;
    deleteAudioOnlyAction: string;
    audioDeletedConfirmation: string;
    interruptedRecoveryBanner: string;
  };
  insights: {
    screenTitle: string;
    nonClinicalReminder: string;
    insufficientDataTitle: string;
    insufficientDataBody: string;
    periodDaily: string;
    periodWeekly: string;
    periodMonthly: string;
    periodCustom: string;
    distributionHeading: string;
    activityHistoryHeading: string;
  };
  reports: {
    screenTitle: string;
    selectExcerptsHeading: string;
    explicitSelectionNotice: string;
    userNotesPlaceholder: string;
    previewReportAction: string;
    sharePdfAction: string;
    neverSentAutomaticallyNotice: string;
  };
  resources: {
    screenTitle: string;
    phraseLibraryTab: string;
    breathingTab: string;
    groundingTab: string;
    educationTab: string;
    phraseNonClinicalNotice: string;
    therapistDirectoryTitle: string;
    lastUpdatedLabel: string;
    staleVerificationNotice: string;
    directContactNotice: string;
  };
  emergency: {
    buttonLabel: string;
    modalTitle: string;
    hotlineNumber: string;
    hotlineDescription: string;
    confirmCallTitle: string;
    confirmCallMessage: string;
    callNowConfirmAction: string;
    dialerUnavailableFallbackTitle: string;
    dialerUnavailableFallbackBody: string;
  };
  errors: {
    network: string;
    databaseBusy: string;
    databaseGeneral: string;
    authenticationFailed: string;
    permissionMicrophoneDenied: string;
    validationEmptyEntry: string;
    audioRecordingInterrupted: string;
    aiAnalysisUnavailable: string;
    pdfGenerationFailed: string;
    storageFull: string;
  };
}
