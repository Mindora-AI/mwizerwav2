import type { TranslationDictionary } from '../types.ts';

export const rwTranslations: TranslationDictionary = {
  common: {
    appName: 'Mwizerwa AI',
    tagline: 'Umufasha wawe wizewe mu kubungabunga amarangamutima',
    philosophy: 'Iyegereze umutima wawe. Andika. Shaka ubufasha igihe witeguye.',
    offlineReadyBadge: 'Ikora nta murandasi (Offline)',
    nonClinicalBadge: 'Si isuzuma rya muganga',
    save: 'Bika',
    cancel: 'Hagarika',
    delete: 'Siba',
    edit: 'Hindura',
    retry: 'Ongera ugerageze',
    continueAction: 'Komeza',
    skipOptional: 'Simbuka ubu',
    confirm: 'Emeza',
    back: 'Subira inyuma',
    loading: 'Birimo gutunganywa...',
  },
  navigation: {
    home: 'Ahabanza',
    journal: 'Ikayi',
    voice: 'Ijwi',
    insights: 'Imbonerahamwe',
    resources: 'Imfashanyigisho',
    therapists: 'Abajyanama',
    settings: 'Igenamiterere',
    emergency114: 'Ubufasha 114',
  },
  onboarding: {
    welcomeTitle: 'Murakaza neza kuri Mwizerwa AI',
    welcomeBody:
      'Mwizerwa AI igufasha kugaragaza amarangamutima yawe mu mutekano usesuye, gusobanukirwa uko wiyumva, no kubona imfashanyigisho z’ubuzima bwo mu mutwe mu Rwanda.',
    howJournalingWorksTitle: 'Uko kwandika mu ikayi bikora',
    howJournalingWorksBody:
      'Ushobora kwandika cyangwa gufata amajwi y’ibitekerezo byawe igihe cyose. Ntabwo utegetswe guhitamo uko wiyumva mbere yo kubika.',
    privacyProtectionTitle: 'Umutekano n’ibanga by’amakuru yawe',
    privacyProtectionBody:
      'Inyandiko n’amajwi yawe bibikwa kuri iyi telefone gusa mu buryo burinzwe na SQLCipher (AES-256). Nta makuru yawe yoherezwa kuri murandasi utabyemeye.',
    offlineFirstTitle: 'Ikora neza nta murandasi',
    offlineFirstBody:
      'Kwandika, gufata amajwi, kureba imbonerahamwe, imyitozo yo gutuza, na nimero y’ubutabazi 114 bikora 100% nta murandasi.',
    sentimentExplanationTitle: 'Ibisobanuro by’isuzuma ry’amarangamutima',
    sentimentExplanationBody:
      'Isuzuma ry’amarangamutima rigufasha kubona imigendekere rusange y’inyandiko zawe. Si isuzuma ry’indwara kandi ubu rikoresha Porogaramu y’Igerageza (Mock).',
    nonClinicalDisclaimerTitle: 'Mwizerwa AI ntisimbura muganga',
    nonClinicalDisclaimerBody:
      'Iyi porogaramu ntabwo ari umuganga cyangwa umujyanama. Mu gihe wumva uremerewe cyane, hamagara umurongo utishyurwa 114 wa RBC cyangwa uvugishe umujyanama wemewe.',
    selectLanguagePrompt: 'Hitamo ururimi ukoresha',
    setupBiometricsPrompt: 'Rinda ikayi yawe ukoresheje igikumwe cyangwa isura (Biometrics)',
    enterWithoutAccountCta: 'Injira udakoze konti ya murandasi',
  },
  auth: {
    lockedTitle: 'Ikayi yawe irafunze ku bw’umutekano',
    lockedSubtitle: 'Koresha igikumwe cyangwa isura yawe kugira ngo ufungure Mwizerwa AI.',
    unlockWithBiometrics: 'Fungura ukoresheje Biometrics',
    biometricUnavailableNotice:
      'Iyi telefone ntifite uburyo bwa Biometrics bwemejwe. Ushobora gukomeza mu mutekano.',
    tooManyAttemptsWait:
      'Wagerageje inshuro nyinshi. Tegereza amasegonda make mbere yo kongera.',
  },
  journaling: {
    screenTitle: 'Ikayi y’Amarangamutima',
    newEntryTitle: 'Inyandiko Nshya',
    titlePlaceholder: 'Umutwe w’inyandiko (si itegeko)',
    contentPlaceholder: 'Andika ibitekerezo n’amarangamutima yawe hano mu mudendezo...',
    optionalMoodLabel: 'Uko wiyumva ubu (si itegeko guhitamo):',
    saveDraft: 'Bika agateganyo',
    saveEntry: 'Bika mu ikayi',
    savedLocallySuccess: 'Inyandiko yawe yabitswe mu mutekano kuri telefone yawe.',
    searchPlaceholder: 'Shakisha mu nyandiko zawe...',
    emptyStateTitle: 'Nta nyandiko iraboneka',
    emptyStateBody: 'Tangira wandike uko wiyumva uyu munsi. Ibyo wandika biguma kuri telefone yawe.',
    deleteConfirmPrompt: 'Koko ushaka gusiba iyi nyandiko burundu?',
    sentimentMockBadge: 'Igerageza ridasimbura muganga (Mock v1)',
    sentimentSkippedBadge: 'Isuzuma ntiryakozwe (Inyandiko yabitswe)',
    moodPositive: 'Byiza / Umutuzo',
    moodNeutral: 'Bisanzwe',
    moodNegative: 'Biraremereye',
  },
  voiceJournal: {
    screenTitle: 'Ikayi y’Ijwi',
    permissionPrompt: 'Mwizerwa AI ikeneye uruhushya rwa mikoro kugira ngo ifate ijwi ryawe kuri telefone.',
    startRecording: 'Tangira gufata ijwi',
    pauseRecording: 'Subika gato',
    resumeRecording: 'Komeza gufata ijwi',
    stopAndTranscribe: 'Hagarika uhindure mu nyandiko',
    cancelRecording: 'Siba ibyo wafashe',
    reviewTranscriptTitle: 'Igenzure kandi uhindure inyandiko yavuye mu ijwi',
    offlineVoskBadge: 'Vosk Offline Transcription',
    onlineConsentPrompt: 'Emeza niba ushaka gukoresha murandasi kuri iri jwi gusa',
    deleteAudioOnlyAction: 'Siba amajwi gusa (ugumane inyandiko)',
    audioDeletedConfirmation: 'Amajwi yasibwe burundu, ariko inyandiko yawe iracyabitse.',
    interruptedRecoveryBanner: 'Ifatwa ry’amajwi ryahagaze ariko igice cyafashwe cyarokowe mu mutekano.',
  },
  insights: {
    screenTitle: 'Imigendekere y’Amarangamutima',
    nonClinicalReminder:
      'Icyitonderwa: Izi mbonerahamwe ni ikigereranyo kigufasha kwisuzuma, ntabwo ari isuzuma rya muganga.',
    insufficientDataTitle: 'Inyandiko ntizirahagije',
    insufficientDataBody:
      'Andika nibura inyandiko 3 mu gihe wahisemo kugira ngo imbonerahamwe igaragaze imigendekere yizewe.',
    periodDaily: 'Uyu munsi',
    periodWeekly: 'Icyumweru',
    periodMonthly: 'Ukwezi',
    periodCustom: 'Igihe wahisemo',
    distributionHeading: 'Ikigereranyo cy’amarangamutima',
    activityHistoryHeading: 'Ingano y’inyandiko',
  },
  reports: {
    screenTitle: 'Raporo y’Icyumweru (PDF)',
    selectExcerptsHeading: 'Hitamo inyandiko wemera gushyira muri PDF',
    explicitSelectionNotice:
      'Nta nyandiko ishyirwa muri raporo utabyihitiyemo wowe ubwawe.',
    userNotesPlaceholder: 'Ongeraho inyandiko cyangwa ibisobanuro byawe bwite...',
    previewReportAction: 'Reba imiterere ya PDF mbere yo kuyisohora',
    sharePdfAction: 'Sangiza cyangwa Bika PDF',
    neverSentAutomaticallyNotice:
      'Iyi PDF ikorerwa kuri telefone yawe kandi ntishobora koherezwa abajyanama utabyikoreye.',
  },
  resources: {
    screenTitle: 'Imfashanyigisho n’Imyitozo',
    phraseLibraryTab: 'Imvugo 52 z’Ikinyarwanda',
    breathingTab: 'Guhumeka (4-4-6)',
    groundingTab: 'Umwitozo 5-4-3-2-1',
    educationTab: 'Ubumenyi n’Ihumure',
    phraseNonClinicalNotice: 'Izi mvugo ni izo kuguhumuriza, ntabwo ari isuzuma ry’indwara.',
    therapistDirectoryTitle: 'Urutonde rw’Abajyanama Bemewe mu Rwanda',
    lastUpdatedLabel: 'Yaherukaga kuvugururwa:',
    staleVerificationNotice: 'Amakuru ashobora kuba amaze igihe atavugururwa kuri murandasi.',
    directContactNotice: 'Ushobora kwihamagarira umujyanama wowe ubwawe.',
  },
  emergency: {
    buttonLabel: 'Ubufasha 114',
    modalTitle: 'Ubufasha bw’ako kanya mu Rwanda (114)',
    hotlineNumber: '114',
    hotlineDescription:
      'Umurongo utishyurwa w’Ikigo cy’Igihugu gishinzwe Ubuzima (RBC) ufasha ku bibazo by’ubuzima bwo mu mutwe amasaha 24/7.',
    confirmCallTitle: 'Emeza guhamagara 114',
    confirmCallMessage: 'Urifuza gufungura telefone ukihamagarira umurongo w’ubufasha 114 ubu?',
    callNowConfirmAction: 'Yego, fungura 114',
    dialerUnavailableFallbackTitle: 'Guhamagara ntibikunze kuri iki gikoresho',
    dialerUnavailableFallbackBody:
      'Koresha indi telefone uhamagare 114 (ntibishyuzwa mu Rwanda), cyangwa ugane ibitaro by’akarere bikwegereye.',
  },
  errors: {
    network: 'Murandasi ntibonetse. Ikayi yawe n’imyitozo bikomeza gukora nta kibazo.',
    databaseBusy: 'Ikayi yawe ihuze akanya gato. Ongera ugerageze mu kanya.',
    databaseGeneral: 'Habaye ikibazo mu kubika, ariko ibyo wanditse ntibyabuze. Ongera ugerageze.',
    authenticationFailed: 'Kwemeza umwirondoro ntibyakunze. Ongera ugerageze witonze.',
    permissionMicrophoneDenied:
      'Uruhushya rwa mikoro rwanze. Ushobora kurwemeza mu igenamiterere rya telefone cyangwa ukandika.',
    validationEmptyEntry: 'Andika nibura ijambo rimwe mbere yo kubika inyandiko.',
    audioRecordingInterrupted:
      'Gufata amajwi byakomwe mu nkokora, ariko igice wari wafashe cyabitswe mu mutekano.',
    aiAnalysisUnavailable:
      'Isuzuma ry’amarangamutima ntiryabashije gukorwa ubu, ariko inyandiko yawe yabitswe neza.',
    pdfGenerationFailed: 'Gukora PDF ntibyakunze ubu. Ongera ugerageze.',
    storageFull:
      'Ububiko bwa telefone yawe bwenda kuzura. Siba amajwi atagikenewe kugira ngo ubone umwanya.',
  },
};
