/**
 * Offline Kinyarwanda Emotional Phrase Library (Section 1.9).
 * - Contains 52 curated Kinyarwanda emotional expressions.
 * - Includes Kinyarwanda original, English & French translations, emotional category,
 *   and supportive non-clinical responses in all three languages.
 * - Works 100% offline and explicitly states that a phrase match is never a medical assessment.
 */

import type { SupportedLanguage } from '../../localization/types.ts';

export type EmotionalCategory =
  | 'sadness'
  | 'calm'
  | 'anxiety'
  | 'exhaustion'
  | 'joy'
  | 'loneliness'
  | 'hope'
  | 'anger'
  | 'gratitude'
  | 'overwhelm'
  | 'guilt'
  | 'grief'
  | 'vulnerability';

export interface KinyarwandaPhraseItem {
  readonly id: string;
  readonly kinyarwanda: string;
  readonly translations: Readonly<Record<SupportedLanguage, string>>;
  readonly category: EmotionalCategory;
  readonly supportiveResponse: Readonly<Record<SupportedLanguage, string>>;
  readonly isMedicalAssessment: false;
}

type RawPhraseSeed = readonly [
  string,
  string,
  string,
  string,
  EmotionalCategory,
  string,
  string,
  string,
];

const RAW_PHRASE_SEEDS: readonly RawPhraseSeed[] = [
  ['ph-001', 'Umutima wanjye uraremerewe', 'My heart feels heavy', 'Mon cœur est lourd', 'sadness', 'Ni ibisanzwe kumva umutima uremerewe rimwe na rimwe. Fata akanya uhumeke witonze; nturi wenyine.', 'It is human to feel a heavy heart sometimes. Take a slow breath; you do not have to carry everything at once.', "Il est naturel d'avoir le cœur lourd parfois. Respirez doucement ; vous n'êtes pas seul(e)."],
  ['ph-002', 'Ndatumva mfite amahoro mu mutima', 'I feel peaceful inside', 'Je ressens la paix intérieure', 'calm', 'Iki ni igihe cyiza cyo kuzirikana icyakuzaniye ayo mahoro no kukigumana.', 'This is a wonderful moment to notice what brought you peace today and honor it.', "C'est un beau moment pour noter ce qui vous apporte cette paix aujourd'hui."],
  ['ph-003', "Mfite ubwoba bw'ejo hazaza", 'I feel anxious about the future', "J'ai peur de l'avenir", 'anxiety', 'Kutamenya ibizaba bishobora gutera ubwoba. Garura ibitekerezo byawe ku kintu kimwe kiri imbere yawe uyu munsi.', 'Uncertainty about tomorrow can feel overwhelming. Try anchoring your attention on just this present moment.', "L'incertitude face à demain peut inquiéter. Ramenez doucement votre attention sur l'instant présent."],
  ['ph-004', 'Ndaniwe mu mutwe no mu mubiri', 'I am exhausted in mind and body', "Je suis épuisé(e) d'esprit et de corps", 'exhaustion', 'Umunaniro wawe ufite ishingiro. Ruhuka gato kandi wiyemerere gufata akaruhuko nta kwicira urubanza.', 'Your tiredness is valid. Give yourself permission to pause and rest without guilt.', 'Votre fatigue est légitime. Accordez-vous une pause bienveillante sans culpabilité.'],
  ['ph-005', 'Nishimye cyane uyu munsi', 'I feel very joyful today', "Je suis très joyeux(se) aujourd'hui", 'joy', 'Ibyishimo byawe ni impano nziza. Andika icyagushimishije kugira ngo uzahora ucyibuka.', 'Your joy is worth celebrating. Write down what sparked this feeling so you can revisit it.', 'Votre joie est précieuse. Notez ce qui a illuminé votre journée pour vous en souvenir.'],
  ['ph-006', 'Ndumva ndi jyenyine', 'I feel lonely and isolated', 'Je me sens seul(e) et isolé(e)', 'loneliness', 'Irungu rirababaza, ariko kugaragaza uko wiyumva ni intambwe ya mbere. Ushobora kuvugisha umuntu wizera.', 'Loneliness can feel deep, yet expressing it here is a gentle first step toward connection.', "La solitude pèse, mais l'exprimer ici est déjà un premier pas vers le réconfort."],
  ['ph-007', 'Ibitekerezo byanjye biriruka cyane', 'My thoughts are racing', "Mes pensées s'emballent", 'anxiety', 'Gerageza umwitozo wo guhumeka cyangwa 5-4-3-2-1 kugira ngo utuze ibitekerezo byawe gahoro gahoro.', 'Try our 5-4-3-2-1 grounding exercise to gently slow down racing thoughts.', "Essayez l'exercice d'ancrage 5-4-3-2-1 pour apaiser doucement le flot de vos pensées."],
  ['ph-008', 'Mfite icyizere ko bizagenda neza', 'I have hope that things will get better', "J'ai espoir que les choses iront mieux", 'hope', 'Icyizere ni imbaraga ikomeye. Komeza utere intambwe nto buri munsi.', 'Hope is a quiet strength. Keep taking one small, steady step at a time.', "L'espoir est une force précieuse. Continuez d'avancer pas à pas."],
  ['ph-009', 'Ndumva mfite agahinda kenshi', 'I feel deep sadness', 'Je ressens une profonde tristesse', 'sadness', 'Kwemerera agahinda kubaho bituma umutima uruhuka. Ntacyo bitwaye kurira cyangwa kwandika uko wiyumva.', 'Allowing yourself to acknowledge sadness is healthy. Take your time writing what is on your heart.', "Accueillir sa tristesse avec douceur aide à s'apaiser. Prenez le temps d'écrire ce que vous ressentez."],
  ['ph-010', 'Mfite umujinya mwinshi', 'I feel strong anger', 'Je ressens beaucoup de colère', 'anger', 'Umujinya ugaragaza ko hari ikintu kikubangamiye. Humeka inshuro eshatu ndende mbere yo kugira icyo ukora.', 'Anger often signals that an important boundary felt crossed. Take three slow breaths to create space.', "La colère signale souvent qu'une limite a été touchée. Prenez trois grandes respirations pour vous poser."],
  ['ph-011', 'Ndashimira ibyo mfite uyu munsi', 'I am grateful for what I have today', "Je suis reconnaissant(e) pour ce que j'ai aujourd'hui", 'gratitude', 'Gushimira bituma tubona umucyo no mu bihe bisanzwe. Komeza uwo muco mwiza.', 'Gratitude grounds us in everyday warmth. Recording small blessings builds lasting resilience.', 'La gratitude ancre le cœur dans le positif. Continuer à noter ces instants renforce la sérénité.'],
  ['ph-012', "Ndumva ndemerewe n'inshingano", 'I feel overwhelmed by responsibilities', 'Je me sens submergé(e) par les responsabilités', 'overwhelm', 'Ntugomba kurangiza byose icyarimwe. Hitamo akantu kamwe koroheje ubanze ukore uyu munsi.', 'You do not need to solve everything at once. Pick one small, manageable task and pause between steps.', "Vous n'avez pas à tout accomplir d'un coup. Choisissez une petite étape simple pour commencer."],
  ['ph-013', 'Nabuze ibitotsi kubera guhangayika', 'I cannot sleep because of worry', "Je n'arrive pas à dormir à cause des soucis", 'anxiety', 'Andika ibiguhangayikishije hano kugira ngo ubikure mu mutwe, hanyuma ugerageze guhumeka gahoro.', 'Setting your worries down on paper can help your mind let go for the night.', 'Déposer vos soucis par écrit peut aider votre esprit à relâcher la pression avant de dormir.'],
  ['ph-014', 'Ndatuje kandi ndumva mfite imbaraga', 'I feel calm and strong', 'Je me sens calme et fort(e)', 'calm', 'Ni byiza cyane. Kwita ku mutuzo wawe ni intambwe ikomeye mu buzima bwiza bwo mu mutwe.', 'Feeling grounded and strong is wonderful. Notice the habits that supported you today.', "Se sentir calme et fort est précieux. Prenez note de ce qui vous a soutenu aujourd'hui."],
  ['ph-015', 'Ndumva nta mbaraga mfite zo guhaguruka', 'I feel like I have no energy to get up', "Je sens que je n'ai plus d'énergie", 'exhaustion', 'Iyo imbaraga zishize, kwigirira impuhwe ni ingenzi. Kunywa amazi cyangwa kwicara ku zuba gato bishobora gufasha.', 'When energy is low, gentle self-compassion matters most. Even a sip of water or a slow breath counts.', "Quand l'énergie manque, soyez doux avec vous-même. Même un petit geste d'attention compte."],
  ['ph-016', "Mfite ipfunwe ry'ibyo nakoze", 'I feel ashamed or regretful', "J'ai honte ou je regrette", 'guilt', 'Buri muntu akora amakosa. Kwiga ku byabaye ukigirira imbabazi bifasha gutera imbere.', 'Every person makes mistakes. Treating yourself with patience allows room for growth.', "Tout le monde fait des erreurs. La bienveillance envers soi-même permet d'apprendre et d'avancer."],
  ['ph-017', 'Ndumva mfite ihumure', 'I feel comforted and relieved', 'Je me sens réconforté(e) et soulagé(e)', 'calm', "Ihumure ni ikimenyetso cy'uko umubiri n'umutima biri kuruhuka. Komeza ubyiteho.", 'Relief allows both mind and body to soften. Take a moment to enjoy this lighter feeling.', "Le soulagement permet au corps et à l'esprit de se détendre. Savourez cet apaisement."],
  ['ph-018', 'Ndumva nshobewe sinzi icyo nakora', 'I feel confused and unsure what to do', 'Je me sens perdu(e) et confus(e)', 'overwhelm', 'Iyo ushobewe, si ngombwa gufata icyemezo gikomeye ako kanya. Andika ibyo ubona byose witonze.', "When things feel unclear, you don't need every answer right now. Writing thoughts out can bring clarity.", 'Dans le doute, inutile de tout décider tout de suite. Écrire librement aide à y voir plus clair.'],
  ['ph-019', 'Ndishimiye intambwe nateye', 'I am proud of the step I took', "Je suis fier/fière du pas que j'ai franchi", 'joy', 'Buri ntambwe nto ifite agaciro. Kwishimira ibyo wagezeho bitera imbaraga.', 'Every small step forward deserves recognition. Celebrate your progress today.', 'Chaque petit progrès mérite d’être reconnu. Félicitez-vous pour ce pas en avant.'],
  ['ph-020', 'Mfite ubwoba bwo kuvuga uko niyumva', 'I am afraid to talk about how I feel', "J'ai peur de parler de ce que je ressens", 'anxiety', "Aha mu ikayi yawe ni ahantu hizewe kandi h'ibanga. Andika wisanzuye ntawe ukuvugiramo.", 'Your journal here is private and stays on your device. You can express yourself freely at your own pace.', 'Votre journal est privé et sécurisé sur votre téléphone. Exprimez-vous librement à votre rythme.'],
  ['ph-021', 'Ndumva nkumbuye umuntu nakundaga', 'I deeply miss someone I loved', 'Une personne chère me manque profondément', 'grief', "Gukumbura uwo wakundaga ni ikimenyetso cy'urukundo. Kwibuka ibihe byiza mwagiranye birafasha.", 'Missing someone deeply reflects the love you shared. Honoring those memories in writing can be healing.', "Le manque témoigne de l'affection partagée. Écrire vos souvenirs peut apporter un doux réconfort."],
  ['ph-022', 'Ndumva mfite umutekano usesuye', 'I feel safe and grounded', 'Je me sens en sécurité et ancré(e)', 'calm', 'Kumva ufite umutekano bituma umutima utuza. Zirikana ahantu n’abantu bagufasha kumva umeze utyo.', 'Feeling safe and grounded is foundational. Notice the surroundings or people that help you feel secure.', "Se sentir en sécurité apaise l'esprit. Notez ce qui favorise ce sentiment autour de vous."],
  ['ph-023', 'Ndumva abandi batanyumva', 'I feel misunderstood by others', 'Je me sens incompris(e) par les autres', 'loneliness', 'Kutizerwa cyangwa kutumvikana birababaza. Hano ushobora gusobanura ibitekerezo byawe uko biri kose.', 'Feeling misunderstood can be isolating. Here, your thoughts and feelings are heard without judgment.', 'Se sentir incompris est difficile. Ici, vous pouvez poser vos mots sans crainte de jugement.'],
  ['ph-024', "Mfite amatsiko n'ibyishimo by'ibiri imbere", 'I feel curious and excited for what is ahead', 'Je suis curieux(se) et enthousiaste pour la suite', 'hope', 'Amatsiko n’ibyishimo bitanga imbaraga nziza. Andika imigambi yawe n’ibyo wifuza kugeraho.', 'Curiosity and anticipation bring fresh energy. Capture what you are looking forward to.', "L'enthousiasme donne de l'élan. Notez vos projets et ce qui vous inspire."],
  ['ph-025', 'Umutima wanjye urasimbagurika kubera ubwoba', 'My heart is pounding from fear', 'Mon cœur bat vite à cause de la peur', 'anxiety', 'Reka tugendane mu mwitozo wo guhumeka: injiza umwuka mu mazuru witonze, uwusohore gahoro.', "Let's slow things down together: inhale gently through your nose for 4 seconds, and exhale slowly.", 'Ralentissons ensemble : inspirez doucement par le nez pendant 4 secondes, puis expirez lentement.'],
  ['ph-026', 'Ndumva nshaka kuruhuka gusa', 'I just need quiet rest', "J'ai juste besoin de repos au calme", 'exhaustion', "Kuruhuka si ubute; ni uburyo umubiri n'ubwonko byiyubaka. Fata akaruhuko ukeneye.", 'Rest is not laziness; it is how your mind and body restore themselves.', "Le repos n'est pas de la paresse ; c'est essentiel pour régénérer le corps et l'esprit."],
  ['ph-027', "Nababajwe n'amagambo bambwiye", 'I was hurt by words spoken to me', "J'ai été blessé(e) par des paroles", 'sadness', "Amagambo mabi ashobora gukomeretsa, ariko ntahindura agaciro kawe nk'umuntu.", 'Harsh words can sting deeply, yet they do not define your worth.', 'Les paroles blessantes font mal, mais elles ne diminuent jamais votre valeur.'],
  ['ph-028', "Ndumva mfite urukundo n'impuhwe", 'I feel loving and compassionate', "Je ressens de l'amour et de la bienveillance", 'gratitude', "Urukundo n'impuhwe uha abandi uzibuke kubiha n'umutima wawe ubwawe.", 'Remember to extend that same warmth and compassion toward yourself as well.', "N'oubliez pas d'offrir cette même douceur et bienveillance à vous-même."],
  ['ph-029', 'Ibintu byose birimo kugenda nabi', 'It feels like everything is going wrong', "J'ai l'impression que tout va de travers", 'overwhelm', "Iyo ibibazo byegeranye, bishobora kugaragara nk'aho byose byazambye. Humeka gato kandi urebe ikintu kimwe gito ushobora kwitaho.", 'On difficult days, setbacks can pile up. Pause, breathe, and take the day one hour at a time.', "Les jours difficiles donnent l'impression que tout s'accumule. Respirez et avancez heure par heure."],
  ['ph-030', 'Nafashe umwanya wo kwiyitaho uyu munsi', 'I took time for self-care today', "J'ai pris soin de moi aujourd'hui", 'joy', 'Kwiyitaho ni impano uha ubuzima bwawe. Komeza uhe agaciro umutuzo wawe.', 'Taking time for self-care is an investment in your well-being. Well done.', 'Prendre soin de soi est essentiel pour son équilibre. Bravo pour ce moment accordé à vous-même.'],
  ['ph-031', 'Ndumva mfite ubwoba bwo gutsindwa', 'I am afraid of failing', "J'ai peur d'échouer", 'anxiety', 'Kugerageza ubwabyo ni ubutwari. No mu ngorane tuhakura amasomo adufasha gukura.', 'Trying takes courage. Whatever happens, each attempt teaches you something valuable.', 'Essayer demande du courage. Chaque étape est une occasion d’apprendre sans se juger.'],
  ['ph-032', 'Ndumva mfite isoni zo gusaba ubufasha', 'I feel shy or hesitant to ask for help', "J'hésite à demander de l'aide", 'vulnerability', "Gusaba ubufasha si intege nke; ni ubutwari. Hari abajyanama b'ubuzima bwo mu mutwe biteguye kugutega amatwi.", 'Asking for support is a sign of strength, not weakness. Caring professionals in Rwanda are ready to listen.', "Demander de l'aide est une force, jamais une faiblesse. Des professionnels sont là pour vous écouter."],
  ['ph-033', 'Umuryango wanjye wampaye ihumure', 'My family or friends comforted me', "Mes proches m'ont apporté du réconfort", 'gratitude', 'Kugira abantu bagushyigikiye ni umugisha ukomeye. Andika uko byakugiriye umumaro.', 'Supportive relationships are a wonderful anchor. Note what felt most helpful in that connection.', 'Le soutien des proches est précieux. Notez ce qui vous a fait du bien dans cet échange.'],
  ['ph-034', 'Ndumva narakariye ibyambayeho', 'I feel frustrated about what happened to me', 'Je suis frustré(e) par ce qui m’est arrivé', 'anger', 'Birumvikana kubabara iyo ibintu bitagenze uko wabiteganyaga. Kwandika uko byagenze bifasha gusohora uburakari.', 'Frustration is a natural response to unfair or unexpected events. Writing it out safely releases tension.', 'La frustration est légitime face aux imprévus. L’écrire ici aide à relâcher la tension.'],
  ['ph-035', 'Ndumva mfite umutima utuje nyuma yo guhumeka', 'I feel calmer after breathing deeply', 'Je me sens plus calme après avoir respiré', 'calm', 'Guhumeka witonze bifasha umubiri kumenya ko uri mu mutekano. Komeza ubyifashishe igihe cyose ubikeneye.', 'Slow breathing signals safety to your nervous system. You can return to this tool anytime.', 'La respiration lente apaise le système nerveux. Revenez à cet exercice dès que vous en ressentez le besoin.'],
  ['ph-036', 'Ndumva nta gaciro mfite uyu munsi', 'I feel discouraged about myself today', "Je me sens découragé(e) aujourd'hui", 'sadness', 'Ibihe bigoye bishobora gutuma wiyumva utyo, ariko ufite agaciro gakomeye. Niba bikomeje, hamagara 114 cyangwa uvugishe umujyanama.', 'Hard days can cloud how we see ourselves, but your life and presence have deep value. Consider reaching out to someone you trust or calling 114.', 'Les moments difficiles voilent parfois notre valeur, mais vous comptez énormément. N’hésitez pas à parler à un proche ou à appeler le 114.'],
  ['ph-037', 'Nishimiye akazi narangije uyu munsi', 'I feel satisfied with what I accomplished today', 'Je suis satisfait(e) de ma journée', 'joy', 'Kwishimira imirimo yawe bitanga imbaraga zo gukomeza. Ruhuka neza nimugoroba.', 'Acknowledging your daily effort builds steady confidence. Enjoy a well-earned rest.', 'Reconnaître ses efforts quotidiens nourrit la confiance. Profitez d’un repos bien mérité.'],
  ['ph-038', "Ndumva mfite ubwoba bw'ubuzima bwanjye cyangwa bw'abanjye", "I am worried about my health or family's well-being", "Je m'inquiète pour ma santé ou celle de mes proches", 'anxiety', 'Guhangayikira abo ukunda birumvikana. Zirikana ibiri mu bushobozi bwawe uyu munsi kandi usabe inama z’abaganga.', 'Caring deeply about health and family is natural. Focus on the steps within your control today.', 'S’inquiéter pour la santé des siens est humain. Concentrez-vous sur ce que vous pouvez faire aujourd’hui.'],
  ['ph-039', 'Ndumva mfite amahoro yo kubabarira', 'I feel ready to forgive and let go', 'Je me sens prêt(e) à pardonner et lâcher prise', 'calm', 'Kurekura umutwaro wo mu mutima biha ubwigenge. Genza gahoro kandi wubahe intambwe ugezeho.', 'Letting go of emotional weight frees your own heart. Move at the pace that feels right for you.', 'Lâcher prise allège le cœur. Avancez avec douceur à votre propre rythme.'],
  ['ph-040', 'Ndumva mfite agahinda katagira impamvu igaragara', 'I feel sad without knowing exactly why', 'Je me sens triste sans savoir pourquoi', 'sadness', 'Si ngombwa buri gihe kumenya impamvu y’amarangamutima. Kwiyemerera kubaho uko wiyumva ubu birahagije.', 'Emotions do not always need an immediate explanation. Sitting gently with yourself is enough for now.', 'Les émotions n’ont pas toujours d’explication immédiate. Soyez simplement bienveillant(e) envers vous-même.'],
  ['ph-041', 'Ndumva mfite imbaraga zo gutangira bushya', 'I feel ready for a fresh start', 'Je me sens prêt(e) pour un nouveau départ', 'hope', 'Buri munsi ni amahirwe mashya. Tangira ku kintu kimwe gito kigufasha kwiyumva neza.', 'Every sunrise offers a fresh page. Start with one gentle intention for today.', 'Chaque jour offre une nouvelle page. Commencez par une intention simple et réaliste.'],
  ['ph-042', "Ndumva mpangayikishijwe n'amafaranga n'imibereho", 'I feel stressed about finances and daily living', 'Je suis stressé(e) par les finances et le quotidien', 'overwhelm', 'Imihangayiko y’imibereho iremerera benshi. Fata akanya uhumeke kandi uganire n’umuntu wizera ku buryo bwo gushaka igisubizo.', 'Financial pressure is deeply stressful. Take a calming breath and separate your personal worth from tough circumstances.', 'Les soucis matériels pèsent lourdement. Respirez et rappelez-vous que votre valeur dépasse ces difficultés.'],
  ['ph-043', 'Ndumva ntuje iyo ndeba ibidukikije', 'Nature and quiet surroundings make me feel peaceful', 'La nature et le calme m’apaisent', 'calm', 'Kwitegereza ikirere, ibiti, n’umuyaga ni uburyo bwiza bwo kugarura ibitekerezo mu mwanya wabyo.', 'Connecting with the natural world around you is a wonderful grounding practice.', 'Observer la nature autour de soi est une excellente façon de retrouver son ancrage.'],
  ['ph-044', 'Ndumva mfite ubwoba bwo kugaragara mu bandi', 'I feel nervous being around a crowd of people', 'Je me sens nerveux(se) au milieu des autres', 'anxiety', 'Ni ibisanzwe kumva wifuza ahantu hatuje. Wimere imbabazi kandi ufate akaruhuko iyo ubikeneye.', 'Social spaces can feel draining sometimes. Honor your need for quiet pauses when you need them.', 'Les groupes peuvent parfois fatiguer. Respectez votre besoin de calme et de pauses.'],
  ['ph-045', 'Ndishimira inshuti yanteye inkunga', 'I am thankful for a friend who encouraged me', 'Je remercie un(e) ami(e) qui m’a encouragé(e)', 'gratitude', 'Inshuti nziza ni umugisha. Kwandika amagambo meza yakubwiye bizagufasha no mu gihe kizaza.', 'Kind words from a friend are worth treasuring. Save them here to read again on harder days.', 'Les mots bienveillants d’un ami sont précieux. Notez-les ici pour les relire plus tard.'],
  ['ph-046', 'Ndumva mfite umujinya ariko sinshaka guhutaza abandi', 'I feel angry and want to handle it calmly', 'Je suis en colère mais je veux rester calme', 'anger', 'Kumenya ko ufite umujinya ukirinda guhutaza ni ubushishozi bukomeye. Kwandika hano bigufasha kuwucoca mu mutuzo.', 'Recognizing anger while choosing a calm response shows deep self-awareness.', 'Reconnaître sa colère tout en choisissant le calme est une grande preuve de maîtrise de soi.'],
  ['ph-047', 'Ndumva mfite akanyamuneza mu gitondo', 'I woke up feeling refreshed and cheerful', 'Je me suis réveillé(e) de bonne humeur', 'joy', 'Tangira umunsi wawe n’ako kanyamuneza kandi ugerageze kukagumana mu mirimo yawe.', 'A bright morning is a lovely gift. Carry this gentle energy through your day.', 'Un réveil serein est un beau cadeau. Emportez cette douce énergie tout au long de la journée.'],
  ['ph-048', 'Ndumva mfite intimba yo kubura icyo nakundaga', 'I am grieving a loss', 'Je traverse un deuil ou une perte', 'grief', 'Agahinda ko kubura icyo wakundaga ntikagira igihe ntarengwa. Genza gahoro kandi wiyemerere gufashwa.', 'Grief has no fixed timetable. Be gentle with yourself and lean on supportive people around you.', 'Le deuil n’a pas de calendrier. Soyez doux avec vous-même et acceptez le soutien de votre entourage.'],
  ['ph-049', "Ndumva nshaka kuganira n'umujyanama w'ubuzima bwo mu mutwe", 'I would like to speak with a mental health professional', "J'aimerais parler à un professionnel de santé mentale", 'hope', 'Icyo ni icyemezo cyiza cyane. Reba mu rutonde rw’abajyanama bemewe mu Rwanda muri iyi porogaramu cyangwa uhamagare 114.', 'Reaching out to a professional is a courageous choice. Explore our verified Rwanda Therapist Directory anytime.', 'Consulter un professionnel est une démarche courageuse. Consultez notre répertoire vérifié au Rwanda.'],
  ['ph-050', 'Ndumva mfite umutuzo nyuma yo kwandika', 'I feel lighter after writing in my journal', 'Je me sens plus léger/légère après avoir écrit', 'calm', 'Kwandika uko wiyumva bituma ibitekerezo bituza. Urakoze guha agaciro amarangamutima yawe uyu munsi.', 'Putting feelings into words often lightens the mind. Thank you for taking time for yourself today.', 'Mettre des mots sur ses émotions allège l’esprit. Merci d’avoir pris ce temps pour vous aujourd’hui.'],
  ['ph-051', 'Ndumva mpangayitse ariko ndimo kugerageza kwihangana', 'I feel anxious, yet I am trying to stay patient with myself', "Je suis anxieux(se), mais j'essaie d'être patient(e) avec moi-même", 'anxiety', 'Kwihanganira umutima wawe mu gihe cy’ubwoba ni intambwe ikomeye. Komeza uhumeke gahoro.', 'Meeting anxiety with patience rather than harshness is a powerful practice.', "Accueillir l'anxiété avec patience plutôt qu'avec dureté aide beaucoup à s'apaiser."],
  ['ph-052', "Ndumva mfite icyizere cy'uko ntari jyenyine", 'I feel reassured that I am not alone', 'Je me sens rassuré(e) de savoir que je ne suis pas seul(e)', 'hope', 'Nturi wenyine rwose. Hari abantu n’inzego z’ubufasha mu Rwanda biteguye kukuba hafi igihe cyose.', "You are never alone. Community support and Rwanda's 114 helpline are always available when needed.", "Vous n'êtes jamais seul(e). Des ressources et la ligne 114 au Rwanda sont toujours disponibles."],
];

export const KINYARWANDA_PHRASE_LIBRARY: readonly KinyarwandaPhraseItem[] = RAW_PHRASE_SEEDS.map(
  ([id, rw, en, fr, category, respRw, respEn, respFr]) => ({
    id,
    kinyarwanda: rw,
    translations: {
      rw,
      en,
      fr,
    },
    category,
    supportiveResponse: {
      rw: respRw,
      en: respEn,
      fr: respFr,
    },
    isMedicalAssessment: false as const,
  }),
);

export function searchPhraseLibrary(params?: {
  query?: string;
  category?: EmotionalCategory;
}): readonly KinyarwandaPhraseItem[] {
  const q = (params?.query ?? '').trim().toLowerCase();
  return KINYARWANDA_PHRASE_LIBRARY.filter((item) => {
    if (params?.category && item.category !== params.category) {
      return false;
    }
    if (!q) {
      return true;
    }
    return (
      item.kinyarwanda.toLowerCase().includes(q) ||
      item.translations.en.toLowerCase().includes(q) ||
      item.translations.fr.toLowerCase().includes(q)
    );
  });
}
