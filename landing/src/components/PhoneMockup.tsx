import { useState } from 'react';

type ScreenTab = 'home' | 'voice' | 'insights' | 'breathe';
type MoodChoice = 'calm' | 'steady' | 'heavy';

const SCREEN_TABS: ReadonlyArray<{ id: ScreenTab; label: string }> = [
  { id: 'home', label: 'Check-In' },
  { id: 'voice', label: 'Voice Note' },
  { id: 'insights', label: 'Trends' },
  { id: 'breathe', label: 'Breathe' },
];

export function PhoneMockup() {
  const [activeScreen, setActiveScreen] = useState<ScreenTab>('home');
  const [selectedMood, setSelectedMood] = useState<MoodChoice>('calm');

  return (
    <div className="phone-showcase">
      {/* Ambient Orbital Glow & Floating Glass Telemetry Pills */}
      <div className="phone-orbital-ring phone-orbital-ring--outer" aria-hidden="true" />
      <div className="phone-orbital-ring phone-orbital-ring--inner" aria-hidden="true" />

      <div className="floating-badge floating-badge--top-left" aria-hidden="true">
        <span className="status-dot status-dot--sage" />
        <div>
          <strong>SQLCipher AES-256</strong>
          <span>100% On-Device Vault</span>
        </div>
      </div>

      <div className="floating-badge floating-badge--bottom-right" aria-hidden="true">
        <span className="status-dot status-dot--orange" />
        <div>
          <strong>Rwanda 114 Ready</strong>
          <span>Toll-Free 24/7 Support</span>
        </div>
      </div>

      {/* Interactive Screen Switcher Above Device */}
      <div className="phone-mode-pills" role="tablist" aria-label="Interactive App Preview">
        {SCREEN_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeScreen === tab.id}
            className={`phone-mode-pill ${activeScreen === tab.id ? 'is-active' : ''}`}
            onClick={() => setActiveScreen(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Hardware Frame */}
      <div className="phone-stage">
        <div className="phone">
          <div className="phone-notch" aria-hidden="true">
            <span className="phone-speaker" />
            <span className="phone-camera" />
          </div>

          <div className="phone-screen">
            {/* Status Bar */}
            <div className="phone-status">
              <span>09:41</span>
              <span className="phone-status-right">
                <span className="phone-offline-tag">AIRPLANE MODE • OFFLINE</span>
              </span>
            </div>

            {/* Top Utility Row inside App */}
            <div className="phone-app-bar">
              <div className="phone-vault-pill">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <span>Encrypted Vault</span>
              </div>
              <div className="phone-114-pill">
                <span>114 Help</span>
              </div>
            </div>

            {/* SCREEN 1: HOME & CHECK-IN */}
            {activeScreen === 'home' && (
              <div className="phone-body">
                <div className="phone-overline">KIGALI • THURSDAY</div>
                <div className="phone-greeting">Mwaramutse.</div>
                <div className="phone-subgreeting">Take a quiet moment for yourself.</div>

                <div className="phone-panel">
                  <div className="phone-panel-header">
                    <span className="phone-panel-label">DAILY CHECK-IN</span>
                    <span className="phone-panel-saved">Saved locally</span>
                  </div>
                  <div className="phone-panel-question">Wiyumva ute uyu munsi?</div>
                  <div className="phone-moods">
                    {(
                      [
                        { id: 'calm', label: 'Calm', rw: 'Umutuzo', tone: 'sage' },
                        { id: 'steady', label: 'Steady', rw: 'Bisanzwe', tone: 'beige' },
                        { id: 'heavy', label: 'Heavy', rw: 'Biraremereye', tone: 'orange' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMood(m.id)}
                        className={`phone-mood phone-mood--${m.tone} ${
                          selectedMood === m.id ? 'is-selected' : ''
                        }`}
                      >
                        <span className="phone-mood-dot" />
                        <strong>{m.label}</strong>
                        <small>{m.rw}</small>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="phone-journal-card">
                  <div className="phone-journal-meta">
                    <span>PRIVATE NOTEBOOK</span>
                    <span>Mock v1 • Non-Clinical</span>
                  </div>
                  <p className="phone-journal-text">
                    “Uyu munsi nafashe akanya ko guhumeka witonze. Ndumva mfite amahoro mu mutima.”
                  </p>
                  <div className="phone-journal-footer">
                    <span className="phone-tag-sage">Positive Tone</span>
                    <span className="phone-time-stamp">Just now</span>
                  </div>
                </div>

                <div className="phone-bento-mini">
                  <button
                    type="button"
                    className="phone-bento-btn"
                    onClick={() => setActiveScreen('voice')}
                  >
                    <span>Voice Note</span>
                    <small>Vosk Offline</small>
                  </button>
                  <button
                    type="button"
                    className="phone-bento-btn"
                    onClick={() => setActiveScreen('breathe')}
                  >
                    <span>4-4-6 Breathe</span>
                    <small>Calm Rhythm</small>
                  </button>
                </div>
              </div>
            )}

            {/* SCREEN 2: VOICE STUDIO */}
            {activeScreen === 'voice' && (
              <div className="phone-body">
                <div className="phone-overline">OFFLINE VOICE JOURNAL</div>
                <div className="phone-greeting">Speak freely.</div>
                <div className="phone-subgreeting">
                  Transcribed on-device with Vosk. Audio is encrypted with AES-256-GCM.
                </div>

                <div className="phone-voice-card">
                  <div className="phone-voice-header">
                    <span className="phone-rec-badge">● REC • KINYARWANDA</span>
                    <span className="phone-rec-timer">01:24</span>
                  </div>

                  <div className="phone-waveform" aria-hidden="true">
                    {[32, 56, 78, 44, 92, 64, 86, 50, 72, 96, 60, 42, 80, 54, 36].map(
                      (h, idx) => (
                        <span
                          key={idx}
                          className="phone-wave-bar"
                          style={{
                            height: `${h}%`,
                            animationDelay: `${idx * 0.08}s`,
                          }}
                        />
                      ),
                    )}
                  </div>

                  <p className="phone-transcript-preview">
                    “Ndumva mfite icyizere ko bizagenda neza nubwo uyu munsi wari uremereye gato...”
                  </p>

                  <div className="phone-voice-actions">
                    <span className="phone-voice-btn phone-voice-btn--ghost">Delete Audio Only</span>
                    <span className="phone-voice-btn phone-voice-btn--primary">Save Transcript</span>
                  </div>
                </div>
              </div>
            )}

            {/* SCREEN 3: MOOD INSIGHTS */}
            {activeScreen === 'insights' && (
              <div className="phone-body">
                <div className="phone-overline">7-DAY PATTERNS</div>
                <div className="phone-greeting">Mood Insights</div>
                <div className="phone-subgreeting">
                  Approximate personal reflections — never a clinical diagnosis.
                </div>

                <div className="phone-chart-card">
                  <div className="phone-chart-top">
                    <span>Weekly Activity</span>
                    <strong>12 Entries</strong>
                  </div>
                  <div className="phone-bars-row">
                    {[
                      { day: 'M', h: 48, c: 'sage' },
                      { day: 'T', h: 72, c: 'sage' },
                      { day: 'W', h: 56, c: 'beige' },
                      { day: 'T', h: 86, c: 'sage' },
                      { day: 'F', h: 42, c: 'orange' },
                      { day: 'S', h: 78, c: 'sage' },
                      { day: 'S', h: 92, c: 'sage' },
                    ].map((bar, idx) => (
                      <div className="phone-bar-col" key={idx}>
                        <div className="phone-bar-track">
                          <div
                            className={`phone-bar-fill phone-bar-fill--${bar.c}`}
                            style={{ height: `${bar.h}%` }}
                          />
                        </div>
                        <small>{bar.day}</small>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="phone-pdf-banner">
                  <div>
                    <strong>Weekly PDF Export</strong>
                    <span>Explicit excerpt opt-in • Local generation</span>
                  </div>
                  <span className="phone-pdf-pill">PDF</span>
                </div>
              </div>
            )}

            {/* SCREEN 4: 4-4-6 BREATHING */}
            {activeScreen === 'breathe' && (
              <div className="phone-body phone-body--center">
                <div className="phone-overline">4-4-6 GUIDED RHYTHM</div>
                <div className="phone-greeting">Inhale gently</div>

                <div className="phone-breathe-stage">
                  <div className="phone-breathe-halo" />
                  <div className="phone-breathe-orb">
                    <strong>4s</strong>
                    <span>INHALE</span>
                  </div>
                </div>

                <p className="phone-breathe-caption">
                  Injiza umwuka mu mazuru witonze amasegonda 4, uwufate 4, uwusohore 6.
                </p>
              </div>
            )}

            {/* Floating Bottom Navigation inside Phone */}
            <div className="phone-bottom-nav" aria-hidden="true">
              {SCREEN_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveScreen(t.id)}
                  className={`phone-nav-item ${activeScreen === t.id ? 'is-active' : ''}`}
                >
                  <span className="phone-nav-dot" />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
