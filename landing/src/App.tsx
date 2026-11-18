import { PhoneMockup } from './components/PhoneMockup';
import { Reveal } from './components/Reveal';

const FEATURES = [
  {
    name: 'Offline-First Mood Journal',
    description:
      'Voice or text entries that work without internet. Encrypted and private on your device.',
  },
  {
    name: 'Guided Supportive Conversation',
    description:
      'Talk freely. Receive short, kind advice (not therapy) and get recommended wellness exercises when helpful.',
  },
  {
    name: 'Mood Trends',
    description:
      'See your emotional patterns over time with simple, clear visualizations.',
  },
  {
    name: 'Wellness Exercises',
    description:
      'Guided breathing, grounding (5-4-3-2-1), and relaxation exercises that work offline.',
  },
  {
    name: 'Weekly PDF Summaries',
    description: 'Export a clean summary to share with a counselor when you choose.',
  },
  {
    name: 'Emergency Support',
    description:
      'One-tap access to Rwanda’s mental health helpline (114) plus a verified therapist directory.',
  },
  {
    name: 'Multilingual',
    description: 'Full support for Kinyarwanda, English, and French.',
  },
  {
    name: 'Privacy by Design',
    description:
      'Local encrypted storage and biometric unlock. No account required for core features.',
  },
] as const;

const PROBLEMS = [
  {
    title: 'Limited access to professionals',
    body: 'Mental health support is scarce in many communities, especially outside major cities.',
  },
  {
    title: 'Cost and stigma',
    body: 'Seeking help can feel expensive, intimidating, or socially difficult.',
  },
  {
    title: 'Unreliable internet',
    body: 'Rural and mobile connections often drop — emotional care should not depend on Wi‑Fi.',
  },
  {
    title: 'Few tools in Kinyarwanda',
    body: 'Most wellness apps are not built for Rwandan languages, culture, or context.',
  },
] as const;

const STEPS = [
  {
    title: 'Open and share',
    body: 'Speak or type how you feel in a private, calm space.',
  },
  {
    title: 'Receive gentle guidance',
    body: 'Get short, kind feedback and optional offline wellness exercises.',
  },
  {
    title: 'Track and share when ready',
    body: 'Follow your mood over time and export a weekly summary for real human support.',
  },
] as const;

const AUDIENCE = [
  'Secondary students',
  'University students',
  'Rural youth',
  'Anyone seeking private, low-barrier care',
] as const;

export default function App() {
  return (
    <div className="page">
      <header className="nav">
        <div className="shell nav-inner">
          <a className="brand-mark" href="#top">
            Mwizerwa AI
          </a>
          <nav className="nav-links" aria-label="Primary">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#about">About</a>
            <a href="#privacy">Privacy</a>
          </nav>
          <a className="nav-cta" href="#waitlist">
            Get Early Access
          </a>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="shell hero-grid">
            <div className="hero-copy reveal is-visible">
              <h1 className="hero-brand">Mwizerwa AI</h1>
              <p className="hero-headline">Feel. Journal. Seek help when you’re ready.</p>
              <p className="hero-sub">
                Rwanda’s offline-first mental health companion. A private, culturally relevant
                space to reflect on your emotions, track your mood, and connect to real support —
                without needing constant internet.
              </p>
              <div className="hero-actions">
                <a className="btn btn-primary" href="#waitlist">
                  Download the App
                </a>
                <a className="btn btn-ghost" href="#waitlist">
                  Get Early Access
                </a>
              </div>
            </div>
            <div className="reveal is-visible reveal-delay-2">
              <PhoneMockup />
            </div>
          </div>
        </section>

        <section className="section section-beige" id="problem" aria-labelledby="problem-title">
          <div className="shell">
            <Reveal className="section-head">
              <p className="section-kicker">The reality</p>
              <h2 className="section-title" id="problem-title">
                Care should not wait for perfect conditions.
              </h2>
              <p className="section-lead">
                Across Rwanda, people who want to look after their emotional health still face
                real barriers.
              </p>
            </Reveal>
            <Reveal>
              <div className="problem-grid">
                {PROBLEMS.map((item, index) => (
                  <article className="problem-item" key={item.title}>
                    <span className="problem-index">0{index + 1}</span>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </article>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        <section className="section section-navy" id="features" aria-labelledby="features-title">
          <div className="shell">
            <Reveal className="section-head">
              <p className="section-kicker">Solution</p>
              <h2 className="section-title" id="features-title">
                Built for privacy, offline life, and Rwanda.
              </h2>
              <p className="section-lead">
                Mwizerwa AI brings journaling, gentle guidance, and pathways to real support into
                one calm companion.
              </p>
            </Reveal>
            <div className="feature-list">
              {FEATURES.map((feature, index) => (
                <Reveal key={feature.name} delay={(index % 3) + 1 as 1 | 2 | 3}>
                  <article className="feature-row">
                    <h3 className="feature-name">{feature.name}</h3>
                    <p className="feature-desc">{feature.description}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-deep" id="how" aria-labelledby="how-title">
          <div className="shell">
            <Reveal className="section-head">
              <p className="section-kicker">How it works</p>
              <h2 className="section-title" id="how-title">
                Three quiet steps.
              </h2>
            </Reveal>
            <div className="steps">
              {STEPS.map((step, index) => (
                <Reveal key={step.title} delay={(index + 1) as 1 | 2 | 3}>
                  <article className="step">
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-beige" id="about" aria-labelledby="audience-title">
          <div className="shell audience-wrap">
            <Reveal>
              <p className="section-kicker">Who it’s for</p>
              <h2 className="section-title" id="audience-title">
                A private, low-barrier way to care for your mind.
              </h2>
              <p className="section-lead">
                Designed for secondary students, university students, rural youth, and anyone who
                wants emotional support without pressure or accounts.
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

        <section className="philosophy" aria-label="Product philosophy">
          <div className="shell">
            <Reveal>
              <blockquote className="philosophy-quote">
                “Mwizerwa AI is not a therapist. It is a responsible wellness tool that helps you
                reflect and gently points you toward real human support.”
              </blockquote>
              <p className="philosophy-note">Our philosophy — clarity over clinical claims.</p>
            </Reveal>
          </div>
        </section>

        <section className="section section-beige" aria-labelledby="proof-title">
          <div className="shell">
            <Reveal className="section-head">
              <p className="section-kicker">Why it matters</p>
              <h2 className="section-title" id="proof-title">
                Made for Rwandan youth and everyday life.
              </h2>
            </Reveal>
            <div className="proof-grid">
              <Reveal>
                <article className="proof-item">
                  <strong>Built for Rwandan youth</strong>
                  <p>Culturally relevant language, support paths, and local emergency context.</p>
                </article>
              </Reveal>
              <Reveal delay={2}>
                <article className="proof-item">
                  <strong>Works fully offline</strong>
                  <p>Journal, exercises, and mood insights keep working without a connection.</p>
                </article>
              </Reveal>
              <Reveal delay={3}>
                <article className="proof-item">
                  <strong>Supports Kinyarwanda</strong>
                  <p>Also English and French — so more people can feel at home in the app.</p>
                </article>
              </Reveal>
            </div>
          </div>
        </section>

        <section className="final-cta" id="waitlist" aria-labelledby="cta-title">
          <div className="shell">
            <Reveal>
              <h2 id="cta-title">Your private space to feel, reflect, and grow.</h2>
              <p>
                Private, offline, and culturally relevant emotional support — ready when you are.
              </p>
              <div className="final-actions">
                <a className="btn btn-primary" href="mailto:hello@mwizerwa.rw?subject=Early%20Access">
                  Get Early Access
                </a>
                <a className="btn btn-ghost" href="#features">
                  Explore features
                </a>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="footer" id="privacy">
        <div className="shell footer-inner">
          <div>
            <div className="footer-brand">Mwizerwa AI</div>
            <p className="footer-copy">
              Feel. Journal. Seek help when you’re ready. An offline-first wellness companion for
              Rwanda.
            </p>
          </div>
          <nav className="footer-links" aria-label="Footer">
            <a href="#features">Features</a>
            <a href="#about">About</a>
            <a href="#privacy">Privacy</a>
            <a href="mailto:hello@mwizerwa.rw">Contact</a>
          </nav>
        </div>
        <div className="shell">
          <p className="footer-emergency">
            <strong>In crisis?</strong> Call Rwanda’s mental health helpline{' '}
            <strong>114</strong> — free, available 24/7. Mwizerwa AI is not a substitute for
            professional care.
          </p>
        </div>
      </footer>
    </div>
  );
}
