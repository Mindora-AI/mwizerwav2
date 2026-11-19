import { useState, type FormEvent } from 'react';
import { PhoneMockup } from './components/PhoneMockup';
import { Reveal } from './components/Reveal';

type LandingLang = 'en' | 'rw' | 'fr';

const HERO_LOCALIZED: Record<
  LandingLang,
  {
    badge: string;
    headline: string;
    lead: string;
    primaryCta: string;
    secondaryCta: string;
  }
> = {
  en: {
    badge: '100% Offline-First • SQLCipher AES-256 • Built for Rwanda',
    headline: 'Feel. Journal. Seek help when you’re ready.',
    lead: 'Rwanda’s privacy-first mental wellness companion. Express your emotions through text or offline voice notes, understand your mood patterns, and connect with verified Rwandan professionals — with zero cloud account required.',
    primaryCta: 'Get Early Access',
    secondaryCta: 'Explore Interactive Preview',
  },
  rw: {
    badge: 'Ikora Nta Murandasi • SQLCipher AES-256 • Yubakiwe u Rwanda',
    headline: 'Iyegereze umutima wawe. Andika. Shaka ubufasha igihe witeguye.',
    lead: 'Umufasha w’ubuzima bwo mu mutwe wizewe mu Rwanda. Andika cyangwa ufate amajwi y’ibitekerezo byawe nta murandasi, menya imigendekere y’amarangamutima yawe, kandi ubone abajyanama bemewe — udakoze konti.',
    primaryCta: 'Saba Kwemererwa Mbere',
    secondaryCta: 'Reba Imikorere ya Porogaramu',
  },
  fr: {
    badge: '100 % Hors Ligne • SQLCipher AES-256 • Conçu pour le Rwanda',
    headline: 'Ressentez. Écrivez. Demandez de l’aide quand vous êtes prêt(e).',
    lead: 'Le compagnon de bien-être mental confidentiel conçu pour le Rwanda. Exprimez vos émotions par écrit ou par la voix hors ligne, observez vos tendances et accédez à des professionnels vérifiés — sans créer de compte.',
    primaryCta: 'Obtenir un Accès Anticipé',
    secondaryCta: 'Explorer l’Aperçu Interactif',
  },
};

const METRICS = [
  {
    value: '100%',
    label: 'Offline Core',
    detail: 'Journaling, Vosk voice, charts, PDF & 114 work in airplane mode',
  },
  {
    value: 'AES-256',
    label: 'SQLCipher Vault',
    detail: 'Database & per-file audio encrypted on your phone with OS biometrics',
  },
  {
    value: '52+',
    label: 'Kinyarwanda Phrases',
    detail: 'Curated cultural emotional expressions with non-clinical reflections',
  },
  {
    value: '114',
    label: 'Rwanda RBC Helpline',
    detail: 'One-tap confirmed dialer access & 12+ verified Rwandan centers',
  },
] as const;

const BENTO_FEATURES = [
  {
    id: 'journal',
    span: 'wide',
    tag: 'LOCAL-FIRST OWNERSHIP',
    name: 'Encrypted Text & Offline Voice Journaling',
    description:
      'Write in a distraction-free notebook or speak naturally using offline Vosk speech recognition. Audio recordings are encrypted at rest with AES-256-GCM and can be deleted independently while preserving your written transcript.',
    pill: 'Zero Automatic Cloud Uploads',
  },
  {
    id: 'biometrics',
    span: 'normal',
    tag: 'HARDWARE SECURITY',
    name: 'OS Biometric Vault Lock',
    description:
      'Fingerprint and Face ID gate cryptographic key access in SecureStore — not just a visual screen overlay — with automatic inactivity locking.',
    pill: 'No Cloud Account Needed',
  },
  {
    id: 'trends',
    span: 'normal',
    tag: 'TRUTHFUL ANALYTICS',
    name: 'Non-Clinical Mood Insights',
    description:
      'Daily, weekly, and 28-day calendar visualizations computed locally. Built-in minimum-data guards prevent misleading statistics.',
    pill: 'Approximate Pattern Reflections',
  },
  {
    id: 'phrases',
    span: 'normal',
    tag: 'CULTURAL GROUNDING',
    name: '52 Kinyarwanda Expressions',
    description:
      'A preloaded library of 52 authentic Kinyarwanda emotional phrases paired with English and French translations and gentle, non-clinical responses.',
    pill: 'Kinyarwanda • English • Français',
  },
  {
    id: 'exercises',
    span: 'normal',
    tag: 'SOMATIC CALM',
    name: '4-4-6 Breathing & 5-4-3-2-1 Grounding',
    description:
      'Interactive concentric breathing studio and 5-step sensory grounding sequences available anytime without internet connectivity.',
    pill: 'Screen-Reader Accessible',
  },
  {
    id: 'pdf',
    span: 'normal',
    tag: 'USER-CONTROLLED SHARING',
    name: 'Weekly PDF Summary Reports',
    description:
      'Generate a clean weekly report locally on your phone. Journal excerpts are excluded by default unless you explicitly select them.',
    pill: 'Preview Before OS Share',
  },
  {
    id: 'emergency',
    span: 'wide',
    tag: 'REAL HUMAN CONNECTION',
    name: 'Verified Rwanda Directory & 114 Emergency Support',
    description:
      'Browse verified mental health professionals across Kigali, Huye, Butaro, Musanze, Rubavu, Rwamagana, Muhanga, and Karongi offline — plus one-tap confirmed dialing to Rwanda’s toll-free 114 helpline.',
    pill: 'RBC Mental Health Division • CARAES Ndera • CHUK • CHUB',
  },
] as const;

const PROBLEMS = [
  {
    index: '01',
    tag: 'ACCESSIBILITY GAP',
    title: 'Limited access to specialists',
    body: 'Licensed mental health professionals remain concentrated in major centers, leaving students and rural communities with few everyday tools.',
  },
  {
    index: '02',
    tag: 'PRIVACY & STIGMA',
    title: 'Fear of exposure or judgment',
    body: 'Many people hesitate to write down how they feel if an app forces cloud sign-ups, phone numbers, or opaque data collection.',
  },
  {
    index: '03',
    tag: 'CONNECTIVITY REALITY',
    title: 'Unreliable or costly mobile data',
    body: 'Emotional self-care cannot wait for stable Wi‑Fi. Every core tool in Mwizerwa AI works 100% offline from day one.',
  },
  {
    index: '04',
    tag: 'CULTURAL CONTEXT',
    title: 'Few tools built for Kinyarwanda',
    body: 'Global wellness apps rarely honor Kinyarwanda idioms of emotion or connect directly to Rwanda’s 114 helpline and district hospitals.',
  },
] as const;

const SHOWCASE_PHRASES = [
  {
    code: 'PH-001',
    category: 'Sadness / Heaviness',
    rw: 'Umutima wanjye uraremerewe',
    en: 'My heart feels heavy',
    fr: 'Mon cœur est lourd',
    response: {
      rw: 'Ni ibisanzwe kumva umutima uremerewe rimwe na rimwe. Fata akanya uhumeke witonze; nturi wenyine.',
      en: 'It is human to feel a heavy heart sometimes. Take a slow breath; you do not have to carry everything at once.',
      fr: 'Il est naturel d’avoir le cœur lourd parfois. Respirez doucement ; vous n’êtes pas seul(e).',
    },
  },
  {
    code: 'PH-002',
    category: 'Calm & Peace',
    rw: 'Ndatumva mfite amahoro mu mutima',
    en: 'I feel peaceful inside',
    fr: 'Je ressens la paix intérieure',
    response: {
      rw: 'Iki ni igihe cyiza cyo kuzirikana icyakuzaniye ayo mahoro no kukigumana.',
      en: 'This is a wonderful moment to notice what brought you peace today and honor it.',
      fr: 'C’est un beau moment pour noter ce qui vous apporte cette paix aujourd’hui.',
    },
  },
  {
    code: 'PH-008',
    category: 'Hope & Resilience',
    rw: 'Mfite icyizere ko bizagenda neza',
    en: 'I have hope that things will get better',
    fr: 'J’ai espoir que les choses iront mieux',
    response: {
      rw: 'Icyizere ni imbaraga ikomeye. Komeza utere intambwe nto buri munsi.',
      en: 'Hope is a quiet strength. Keep taking one small, steady step at a time.',
      fr: 'L’espoir est une force précieuse. Continuez d’avancer pas à pas.',
    },
  },
  {
    code: 'PH-004',
    category: 'Exhaustion & Rest',
    rw: 'Ndaniwe mu mutwe no mu mubiri',
    en: 'I am exhausted in mind and body',
    fr: 'Je suis épuisé(e) d’esprit et de corps',
    response: {
      rw: 'Umunaniro wawe ufite ishingiro. Ruhuka gato kandi wiyemerere gufata akaruhuko nta kwicira urubanza.',
      en: 'Your tiredness is valid. Give yourself permission to pause and rest without guilt.',
      fr: 'Votre fatigue est légitime. Accordez-vous une pause bienveillante sans culpabilité.',
    },
  },
] as const;

const STEPS = [
  {
    step: '01',
    tag: 'FEEL & EXPRESS',
    title: 'Open your private vault — without an account',
    body: 'Choose Kinyarwanda, English, or French, enable OS biometric lock, and write or record your voice offline. Selecting a mood is always optional.',
  },
  {
    step: '02',
    tag: 'REFLECT & REGULATE',
    title: 'Explore gentle patterns & offline grounding',
    body: 'View truthful 7-day and 28-day mood insights, practice 4-4-6 breathing or 5-4-3-2-1 sensory grounding, and browse 52 Kinyarwanda emotional reflections.',
  },
  {
    step: '03',
    tag: 'SEEK HUMAN CARE',
    title: 'Share a weekly PDF or connect with Rwandan professionals',
    body: 'Explicitly select which excerpts to export into a local PDF for a counselor, browse verified providers across Rwanda, or call 114 anytime.',
  },
] as const;

const AUDIENCE = [
  'Secondary & university students',
  'Young professionals in Kigali & beyond',
  'Rural youth with intermittent connectivity',
  'Counselors seeking client-owned weekly summaries',
  'Anyone who values strict local privacy',
] as const;

export default function App() {
  const [lang, setLang] = useState<LandingLang>('en');
  const [selectedPhraseIdx, setSelectedPhraseIdx] = useState<number>(0);
  const [waitlistEmail, setWaitlistEmail] = useState<string>('');
  const [waitlistSubmitted, setWaitlistSubmitted] = useState<boolean>(false);

  const heroCopy = HERO_LOCALIZED[lang];
  const activePhrase = SHOWCASE_PHRASES[selectedPhraseIdx] ?? SHOWCASE_PHRASES[0];

  const handleWaitlistSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (waitlistEmail.trim().length > 3) {
      setWaitlistSubmitted(true);
    }
  };

  return (
    <div className="page">
      {/* ——— Sticky Glass Navigation ——— */}
      <header className="nav">
        <div className="shell nav-inner">
          <a className="brand-mark" href="#top" aria-label="Mwizerwa AI Home">
            <span className="brand-crest" aria-hidden="true">
              <span className="brand-crest-core" />
            </span>
            <span className="brand-text">Mwizerwa AI</span>
            <span className="brand-country-pill">RWANDA</span>
          </a>

          <nav className="nav-links" aria-label="Primary">
            <a href="#problem">Reality</a>
            <a href="#features">Capabilities</a>
            <a href="#phrases">Kinyarwanda</a>
            <a href="#how">How it works</a>
            <a href="#privacy">Privacy Vault</a>
          </nav>

          <div className="nav-actions">
            <div className="lang-switcher" role="group" aria-label="Language preview">
              {(['en', 'rw', 'fr'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`lang-btn ${lang === code ? 'is-active' : ''}`}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>

            <a className="helpline-pill" href="tel:114" title="Rwanda Mental Health Helpline 114">
              <span className="helpline-dot" />
              <span>114 Helpline</span>
            </a>

            <a className="nav-cta" href="#waitlist">
              Early Access
            </a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* ——— Monumental Hero Section ——— */}
        <section className="hero">
          <div className="shell hero-grid">
            <div className="hero-copy reveal is-visible">
              <div className="hero-eyebrow">
                <span className="status-dot status-dot--sage" />
                <span>{heroCopy.badge}</span>
              </div>

              <h1 className="hero-brand">
                Mwizerwa <span className="hero-brand-accent">AI</span>
              </h1>

              <p className="hero-headline">{heroCopy.headline}</p>

              <p className="hero-sub">{heroCopy.lead}</p>

              <div className="hero-actions">
                <a className="btn btn-primary" href="#waitlist">
                  <span>{heroCopy.primaryCta}</span>
                  <span aria-hidden="true">→</span>
                </a>
                <a className="btn btn-ghost" href="#phrases">
                  {heroCopy.secondaryCta}
                </a>
              </div>

              <div className="hero-trust-row">
                <span className="trust-chip">✓ Zero Cloud Account Required</span>
                <span className="trust-chip">✓ Non-Clinical Companion</span>
                <span className="trust-chip">✓ Kinyarwanda • English • Français</span>
              </div>
            </div>

            <div className="reveal is-visible reveal-delay-2">
              <PhoneMockup />
            </div>
          </div>

          {/* Architectural Metrics Bar */}
          <div className="shell hero-metrics">
            {METRICS.map((item) => (
              <div className="metric-card" key={item.label}>
                <div className="metric-value">{item.value}</div>
                <div className="metric-label">{item.label}</div>
                <p className="metric-detail">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ——— Section 1: The Reality in Rwanda (Warm Beige Editorial Matrix) ——— */}
        <section className="section section-beige" id="problem" aria-labelledby="problem-title">
          <div className="shell">
            <Reveal className="section-split-head">
              <div>
                <p className="section-kicker">01 / The Reality</p>
                <h2 className="section-title" id="problem-title">
                  Emotional care should not wait for perfect conditions.
                </h2>
              </div>
              <p className="section-lead">
                Across Rwanda, people who want to look after their mental well-being still face
                connectivity, cost, language, and privacy barriers. Mwizerwa AI was engineered
                around those exact realities.
              </p>
            </Reveal>

            <Reveal>
              <div className="problem-grid">
                {PROBLEMS.map((item) => (
                  <article className="problem-item" key={item.index}>
                    <div className="problem-top">
                      <span className="problem-index">{item.index}</span>
                      <span className="problem-tag">{item.tag}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </article>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ——— Section 2: Capabilities Bento Grid (Deep Navy) ——— */}
        <section className="section section-navy" id="features" aria-labelledby="features-title">
          <div className="shell">
            <Reveal className="section-split-head">
              <div>
                <p className="section-kicker">02 / Architecture & Capabilities</p>
                <h2 className="section-title" id="features-title">
                  Built for privacy, offline life, and Rwanda.
                </h2>
              </div>
              <p className="section-lead">
                Every feature is designed around local-first data ownership — combining encrypted
                journaling, offline speech recognition, truthful mood analytics, and direct pathways
                to Rwandan professionals.
              </p>
            </Reveal>

            <div className="bento-grid">
              {BENTO_FEATURES.map((feature, index) => (
                <Reveal
                  key={feature.id}
                  className={`bento-card ${
                    feature.span === 'wide' ? 'bento-card--wide' : ''
                  }`}
                  delay={((index % 3) + 1) as 1 | 2 | 3}
                >
                  <div className="bento-card-top">
                    <span className="bento-tag">{feature.tag}</span>
                    <span className="bento-index">0{index + 1}</span>
                  </div>
                  <h3 className="bento-title">{feature.name}</h3>
                  <p className="bento-desc">{feature.description}</p>
                  <div className="bento-footer">
                    <span className="bento-pill">{feature.pill}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ——— Section 3: Interactive Kinyarwanda Emotional Phrase Explorer ——— */}
        <section
          className="section section-deep"
          id="phrases"
          aria-labelledby="phrases-showcase-title"
        >
          <div className="shell">
            <Reveal className="section-split-head">
              <div>
                <p className="section-kicker">03 / Cultural Resonance</p>
                <h2 className="section-title" id="phrases-showcase-title">
                  Honoring how feelings are expressed in Kinyarwanda.
                </h2>
              </div>
              <p className="section-lead">
                Explore a sample from our preloaded offline library of 52 Kinyarwanda emotional
                expressions — each paired with English and French translations and a calm,
                non-clinical reflection.
              </p>
            </Reveal>

            <Reveal>
              <div className="phrase-explorer">
                <div className="phrase-selector-col" role="tablist" aria-label="Sample Kinyarwanda phrases">
                  {SHOWCASE_PHRASES.map((item, idx) => (
                    <button
                      key={item.code}
                      type="button"
                      role="tab"
                      aria-selected={selectedPhraseIdx === idx}
                      className={`phrase-tab-card ${selectedPhraseIdx === idx ? 'is-active' : ''}`}
                      onClick={() => setSelectedPhraseIdx(idx)}
                    >
                      <div className="phrase-tab-meta">
                        <span>{item.code}</span>
                        <span>{item.category}</span>
                      </div>
                      <strong className="phrase-tab-rw">“{item.rw}”</strong>
                      <span className="phrase-tab-en">{item.en}</span>
                    </button>
                  ))}
                </div>

                <div className="phrase-detail-stage" role="tabpanel">
                  <div className="phrase-detail-header">
                    <span className="phrase-badge-category">{activePhrase.category}</span>
                    <span className="phrase-badge-notice">Non-Clinical Reflection • Offline</span>
                  </div>

                  <h3 className="phrase-display-rw">“{activePhrase.rw}”</h3>

                  <div className="phrase-translations-row">
                    <div className="phrase-trans-box">
                      <small>ENGLISH</small>
                      <p>{activePhrase.en}</p>
                    </div>
                    <div className="phrase-trans-box">
                      <small>FRANÇAIS</small>
                      <p>{activePhrase.fr}</p>
                    </div>
                  </div>

                  <div className="phrase-response-panel">
                    <div className="phrase-response-top">
                      <span>SUPPORTIVE COMPANION REFLECTION</span>
                      <div className="lang-switcher lang-switcher--small">
                        {(['rw', 'en', 'fr'] as const).map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setLang(code)}
                            className={`lang-btn ${lang === code ? 'is-active' : ''}`}
                          >
                            {code.toUpperCase()}
                          </button>
                        ))}
                      </div>
                    </div>
                    <p className="phrase-response-body">{activePhrase.response[lang]}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ——— Section 4: Three Quiet Steps ——— */}
        <section className="section section-beige" id="how" aria-labelledby="how-title">
          <div className="shell">
            <Reveal className="section-head">
              <p className="section-kicker">04 / How It Works</p>
              <h2 className="section-title" id="how-title">
                Three quiet steps from self-reflection to human support.
              </h2>
            </Reveal>

            <div className="steps">
              {STEPS.map((item, index) => (
                <Reveal key={item.step} delay={(index + 1) as 1 | 2 | 3}>
                  <article className="step-card">
                    <div className="step-card-top">
                      <span className="step-num">{item.step}</span>
                      <span className="step-tag">{item.tag}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ——— Section 5: Privacy Architecture & Philosophy ——— */}
        <section className="philosophy" id="privacy" aria-label="Privacy and Product Philosophy">
          <div className="shell philosophy-grid">
            <Reveal>
              <p className="section-kicker">05 / Ethical & Security Boundary</p>
              <blockquote className="philosophy-quote">
                “Mwizerwa AI is not a therapist or a clinical diagnostic tool. Technology should
                make emotional self-care more accessible without compromising human connection,
                personal privacy, or user safety.”
              </blockquote>
              <p className="philosophy-note">
                Clarity over clinical claims — designed with strict data minimization.
              </p>
            </Reveal>

            <Reveal delay={2}>
              <div className="vault-spec-card">
                <div className="vault-spec-header">
                  <span className="status-dot status-dot--sage" />
                  <strong>Zero-Knowledge Privacy Guarantees</strong>
                </div>
                <ul className="vault-spec-list">
                  <li>
                    <strong>SQLCipher 256-Bit Database</strong>
                    <span>All journals & mood records encrypted locally on your device.</span>
                  </li>
                  <li>
                    <strong>Per-File AES-256-GCM Voice Blobs</strong>
                    <span>Delete audio recordings independently while keeping your text.</span>
                  </li>
                  <li>
                    <strong>No Silent Cloud Sync or Tracking</strong>
                    <span>Zero behavioral analytics SDKs; sensitive fields redacted from logs.</span>
                  </li>
                  <li>
                    <strong>Mandatory 114 Dialer Confirmation</strong>
                    <span>Immediate offline access to Rwanda’s helpline without accidental calls.</span>
                  </li>
                </ul>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ——— Section 6: Who It's For ——— */}
        <section className="section section-beige" id="about" aria-labelledby="audience-title">
          <div className="shell audience-wrap">
            <Reveal>
              <p className="section-kicker">06 / Built for Community</p>
              <h2 className="section-title" id="audience-title">
                A private, low-barrier space for everyday life in Rwanda.
              </h2>
              <p className="section-lead">
                Designed to run smoothly even on entry-level Android devices and intermittent
                networks — so anyone can reflect privately in the language they trust most.
              </p>
            </Reveal>

            <Reveal delay={2}>
              <div className="audience-tags">
                {AUDIENCE.map((tag) => (
                  <span className="audience-tag" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ——— Section 7: Interactive Early Access / Waitlist CTA ——— */}
        <section className="final-cta" id="waitlist" aria-labelledby="cta-title">
          <div className="shell">
            <Reveal className="cta-panel">
              <p className="section-kicker">Early Access & Partner Preview</p>
              <h2 id="cta-title">Your private space to feel, reflect, and grow.</h2>
              <p className="cta-sub">
                Join the Rwanda pilot release or request the Android preview build for your school,
                university, or wellness organization.
              </p>

              {waitlistSubmitted ? (
                <div className="waitlist-success" role="status">
                  <span className="status-dot status-dot--sage" />
                  <div>
                    <strong>Murakoze! You’re on the early access list.</strong>
                    <span>
                      We’ve prepared your request for <em>{waitlistEmail}</em>. You can also reach
                      our team directly at{' '}
                      <a href="mailto:hello@mwizerwa.rw?subject=Early%20Access">
                        hello@mwizerwa.rw
                      </a>
                      .
                    </span>
                  </div>
                </div>
              ) : (
                <form className="waitlist-form" onSubmit={handleWaitlistSubmit}>
                  <input
                    type="email"
                    required
                    value={waitlistEmail}
                    onChange={(e) => setWaitlistEmail(e.target.value)}
                    placeholder="Enter your email for the Android preview..."
                    aria-label="Email address for early access"
                    className="waitlist-input"
                  />
                  <button type="submit" className="btn btn-primary">
                    Request Early Access
                  </button>
                </form>
              )}

              <div className="final-actions">
                <a
                  className="btn btn-ghost"
                  href="mailto:hello@mwizerwa.rw?subject=Mwizerwa%20AI%20Partnership"
                >
                  Partner with Us (hello@mwizerwa.rw)
                </a>
                <a className="btn btn-ghost" href="#features">
                  Review Architecture
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* ——— Footer ——— */}
      <footer className="footer">
        <div className="shell footer-inner">
          <div>
            <div className="footer-brand-row">
              <span className="brand-crest" aria-hidden="true">
                <span className="brand-crest-core" />
              </span>
              <span className="footer-brand">Mwizerwa AI</span>
            </div>
            <p className="footer-copy">
              Feel. Journal. Seek help when you’re ready. An offline-first, encrypted emotional
              wellness companion designed for Rwanda.
            </p>
          </div>

          <nav className="footer-links" aria-label="Footer">
            <a href="#problem">The Reality</a>
            <a href="#features">Capabilities</a>
            <a href="#phrases">Kinyarwanda Library</a>
            <a href="#how">How It Works</a>
            <a href="#privacy">Privacy Vault</a>
            <a href="mailto:hello@mwizerwa.rw">Contact</a>
          </nav>
        </div>

        <div className="shell">
          <div className="footer-emergency">
            <span className="helpline-badge-large">114 RWANDA HELPLINE</span>
            <p>
              <strong>Need immediate support?</strong> Call the Rwanda Biomedical Centre (RBC)
              Mental Health Helpline at <a href="tel:114"><strong>114</strong></a> — toll-free,
              24/7 across Rwanda. Mwizerwa AI is a personal self-reflection companion and is not a
              substitute for professional medical or psychiatric care.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
