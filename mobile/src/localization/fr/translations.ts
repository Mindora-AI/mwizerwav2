import type { TranslationDictionary } from '../types.ts';

export const frTranslations: TranslationDictionary = {
  common: {
    appName: 'Mwizerwa AI',
    tagline: 'Votre compagnon de bien-être émotionnel hors ligne et confidentiel',
    philosophy: 'Ressentez. Écrivez. Demandez de l’aide quand vous êtes prêt(e).',
    offlineReadyBadge: 'Disponible hors ligne',
    nonClinicalBadge: 'Compagnon non clinique',
    save: 'Enregistrer',
    cancel: 'Annuler',
    delete: 'Supprimer',
    edit: 'Modifier',
    retry: 'Réessayer',
    continueAction: 'Continuer',
    skipOptional: 'Passer pour l’instant',
    confirm: 'Confirmer',
    back: 'Retour',
    loading: 'Traitement en cours...',
  },
  navigation: {
    home: 'Accueil',
    journal: 'Journal',
    voice: 'Voix',
    insights: 'Tendances',
    resources: 'Ressources',
    therapists: 'Annuaire',
    settings: 'Paramètres',
    emergency114: 'Urgence 114',
  },
  onboarding: {
    welcomeTitle: 'Bienvenue sur Mwizerwa AI',
    welcomeBody:
      'Mwizerwa AI vous aide à exprimer vos émotions en toute confidentialité, à comprendre vos tendances d’humeur et à accéder aux ressources vérifiées au Rwanda.',
    howJournalingWorksTitle: 'Comment fonctionne le journal',
    howJournalingWorksBody:
      'Écrivez ou enregistrez vos pensées librement. Le choix d’une humeur reste toujours facultatif.',
    privacyProtectionTitle: 'Protection de vos données privées',
    privacyProtectionBody:
      'Vos écrits et enregistrements vocaux sont chiffrés localement avec SQLCipher (AES-256). Rien n’est envoyé sur le cloud automatiquement.',
    offlineFirstTitle: 'Fonctionnement hors ligne intégral',
    offlineFirstBody:
      'Le journal, l’enregistrement vocal, les graphiques, les exercices d’apaisement et l’appel au 114 fonctionnent sans internet.',
    sentimentExplanationTitle: 'Comprendre l’analyse de tonalité',
    sentimentExplanationBody:
      'Les indicateurs de tonalité reflètent l’ambiance générale de vos textes (actuellement via le module de démonstration déterministe) et ne constituent jamais un diagnostic médical.',
    nonClinicalDisclaimerTitle: 'Ne remplace pas un professionnel de santé',
    nonClinicalDisclaimerBody:
      'Mwizerwa AI n’est ni un thérapeute ni un dispositif médical. En cas de détresse au Rwanda, appelez gratuitement le 114 ou consultez un spécialiste vérifié.',
    selectLanguagePrompt: 'Choisissez votre langue préférée',
    setupBiometricsPrompt: 'Protégez votre journal par empreinte digitale ou reconnaissance faciale',
    enterWithoutAccountCta: 'Entrer sans créer de compte',
  },
  auth: {
    lockedTitle: 'Votre journal est verrouillé',
    lockedSubtitle: 'Utilisez votre empreinte digitale ou votre visage pour déverrouiller Mwizerwa AI.',
    unlockWithBiometrics: 'Déverrouiller par biométrie',
    biometricUnavailableNotice:
      'La biométrie n’est pas configurée sur cet appareil. Le verrouillage local reste actif.',
    tooManyAttemptsWait:
      'Trop de tentatives échouées. Veuillez patienter quelques secondes avant de réessayer.',
  },
  journaling: {
    screenTitle: 'Journal Personnel',
    newEntryTitle: 'Nouvelle note',
    titlePlaceholder: 'Titre de la note (facultatif)',
    contentPlaceholder: 'Écrivez librement vos pensées et émotions...',
    optionalMoodLabel: 'Comment vous sentez-vous ? (Facultatif) :',
    saveDraft: 'Brouillon',
    saveEntry: 'Enregistrer la note',
    savedLocallySuccess: 'Votre note a été chiffrée et enregistrée sur cet appareil.',
    searchPlaceholder: 'Rechercher dans votre journal...',
    emptyStateTitle: 'Votre journal est prêt',
    emptyStateBody: 'Commencez par quelques mots. Tout reste chiffré localement sur votre téléphone.',
    deleteConfirmPrompt: 'Voulez-vous vraiment supprimer définitivement cette note ?',
    sentimentMockBadge: 'Indicateur de démonstration (Mock v1)',
    sentimentSkippedBadge: 'Analyse ignorée (Note enregistrée)',
    moodPositive: 'Apaisé / Positif',
    moodNeutral: 'Stable / Neutre',
    moodNegative: 'Lourd / Difficile',
  },
  voiceJournal: {
    screenTitle: 'Journal Vocal',
    permissionPrompt:
      'Mwizerwa AI a besoin de l’accès au microphone pour enregistrer votre journal vocal localement.',
    startRecording: 'Démarrer l’enregistrement',
    pauseRecording: 'Pause',
    resumeRecording: 'Reprendre',
    stopAndTranscribe: 'Terminer et transcrire',
    cancelRecording: 'Annuler l’enregistrement',
    reviewTranscriptTitle: 'Vérifiez et modifiez la transcription avant d’enregistrer',
    offlineVoskBadge: 'Reconnaissance vocale hors ligne (Vosk)',
    onlineConsentPrompt: 'Autoriser explicitement la transcription en ligne pour cet enregistrement uniquement',
    deleteAudioOnlyAction: 'Supprimer uniquement l’audio (conserver le texte)',
    audioDeletedConfirmation:
      'Le fichier audio chiffré a été supprimé. Votre note écrite est conservée.',
    interruptedRecoveryBanner:
      'L’enregistrement a été interrompu, mais l’audio capturé a été sauvegardé en sécurité.',
  },
  insights: {
    screenTitle: 'Tendances et Aperçus',
    nonClinicalReminder:
      'Rappel : Les tendances de tonalité sont des repères approximatifs et non des évaluations cliniques.',
    insufficientDataTitle: 'Pas encore assez de notes',
    insufficientDataBody:
      'Ajoutez au moins 3 notes sur cette période pour afficher des tendances fiables.',
    periodDaily: 'Jour',
    periodWeekly: 'Semaine',
    periodMonthly: 'Mois',
    periodCustom: 'Personnalisé',
    distributionHeading: 'Répartition des tonalités',
    activityHistoryHeading: 'Activité d’écriture',
  },
  reports: {
    screenTitle: 'Rapport Hebdomadaire (PDF)',
    selectExcerptsHeading: 'Choisissez explicitement les extraits à inclure',
    explicitSelectionNotice:
      'Aucun extrait de journal n’est inclus sans votre sélection explicite.',
    userNotesPlaceholder: 'Ajoutez vos notes personnelles pour ce rapport...',
    previewReportAction: 'Prévisualiser le rapport avant export',
    sharePdfAction: 'Partager ou enregistrer le PDF',
    neverSentAutomaticallyNotice:
      'Le PDF est généré localement et n’est jamais envoyé automatiquement à un tiers.',
  },
  resources: {
    screenTitle: 'Bien-être et Expressions en Kinyarwanda',
    phraseLibraryTab: '52 Expressions Kinyarwanda',
    breathingTab: 'Respiration (4-4-6)',
    groundingTab: 'Ancrage 5-4-3-2-1',
    educationTab: 'Guide Bien-être',
    phraseNonClinicalNotice:
      'Ces expressions culturelles offrent un soutien bienveillant et ne constituent pas un avis médical.',
    therapistDirectoryTitle: 'Professionnels de Santé Mentale Vérifiés au Rwanda',
    lastUpdatedLabel: 'Dernière vérification :',
    staleVerificationNotice: 'Les données n’ont pas été actualisées récemment en ligne.',
    directContactNotice: 'Vous contactez directement le professionnel par téléphone ou e-mail.',
  },
  emergency: {
    buttonLabel: 'Urgence 114',
    modalTitle: 'Ligne d’Assistance Santé Mentale Rwanda (114)',
    hotlineNumber: '114',
    hotlineDescription:
      'Ligne gratuite 24h/24 et 7j/7 du Rwanda Biomedical Centre (RBC) pour le soutien psychologique et médical.',
    confirmCallTitle: 'Confirmer l’appel au 114',
    confirmCallMessage: 'Voulez-vous ouvrir le composeur téléphonique pour appeler le 114 maintenant ?',
    callNowConfirmAction: 'Oui, ouvrir le 114',
    dialerUnavailableFallbackTitle: 'Appel téléphonique indisponible sur cet appareil',
    dialerUnavailableFallbackBody:
      'Veuillez composer gratuitement le 114 depuis n’importe quel téléphone au Rwanda ou vous rendre à l’hôpital de district le plus proche.',
  },
  errors: {
    network: 'Aucune connexion internet. Votre journal et vos outils hors ligne fonctionnent normalement.',
    databaseBusy: 'Votre journal est temporairement occupé. Veuillez réessayer.',
    databaseGeneral: 'L’enregistrement a rencontré un problème, mais votre texte est préservé.',
    authenticationFailed: 'La vérification biométrique a échoué. Veuillez réessayer.',
    permissionMicrophoneDenied:
      'Accès au microphone refusé. Activez-le dans les paramètres ou utilisez le journal écrit.',
    validationEmptyEntry: 'Veuillez écrire ou transcrire quelques mots avant d’enregistrer.',
    audioRecordingInterrupted:
      'L’enregistrement a été interrompu, mais la partie enregistrée a été préservée.',
    aiAnalysisUnavailable:
      'L’analyse de tonalité est indisponible pour le moment, mais votre note est enregistrée.',
    pdfGenerationFailed: 'Impossible de générer le PDF pour le moment. Veuillez réessayer.',
    storageFull:
      'L’espace de stockage est presque plein. Supprimez d’anciens fichiers audio pour libérer de l’espace.',
  },
};
