# Mwizerwa AI — Premium Futuristic Editorial UI/UX Redesign Plan

## 1. Inspection of Existing Codebase (Step 1)

| Layer | Existing Modules Inspected | Preservation & Integration Strategy |
| :--- | :--- | :--- |
| **Domain & Repositories** | `LocalJournalRepository`, `EncryptedDatabaseConnection`, `KeyLifecycleManager` | Preserve 100% of transactional SQLCipher persistence, AES-256-GCM audio encryption, and busy-lock retry logic. Connect directly to a live reactive runtime context (`MwizerwaRuntimeProvider`) so every screen reads and mutates real local repository records. |
| **Services** | `VoiceJournalService` (Vosk offline), `DeterministicMockSentimentAnalyzer`, `WeeklyPdfReportService`, `EmergencySupportService`, `TherapistDirectoryService`, `PublicContentAndBackupSyncService` | Wire all 10 voice recording steps, live waveform bars, real sentiment analysis results, real PDF excerpt selection/preview/sharing, and 114 emergency confirmation directly into the redesigned screens. |
| **Localization** | `rwTranslations`, `enTranslations`, `frTranslations` | Expand dictionary keys to cover editorial welcome/onboarding copy, time-of-day greetings, mood calendar, insight cards, and grouped settings while maintaining 100% `rw`/`en`/`fr` parity. |
| **Theme & Tokens** | `BRAND_PALETTE` (`#0A2239`, `#E6DDD2`, `#6BAF7B`, `#F2994A`, `#94A3B8`, `#F8F7F4`), `TYPOGRAPHY_SCALE` (`Clash Display`) | Elevate `tokens.ts` with responsive Clash Display sizing (36–44px Display down to 10–12px small labels), layered surface elevations, and selective glassmorphic tokens with high-performance non-blurred fallbacks. |

---

## 2. Visual & Interactive Redesign Architecture (Step 2)

### 2.1 Dedicated Geometric Iconography & Editorial Illustrations (`src/shared/components/IconSystem.tsx` & `EditorialIllustrations.tsx`)
- **Zero Emoji Policy**: Replace all decorative symbols with a unified, custom-engineered 2px stroke geometric icon system (`House`, `Notebook`, `Waveform`, `ChartLine`, `BookOpen`, `Wind`, `UserRound`, `Phone`, `Sliders`, `ShieldCheck`, `Bell`, `Search`, `Lock`, `Sparkles`, `Check`, `ChevronRight`, `Plus`, `Trash`, `Edit`, `Share`, `Calendar`, `Globe`, `Play`, `Pause`, `Stop`) and custom expressive mood symbols (`MoodCalmIcon`, `MoodSteadyIcon`, `MoodHeavyIcon`).
- **Editorial Illustrations**: Minimal, architectural, layered compositions using `#0A2239`, `#E6DDD2`, `#6BAF7B`, and `#F2994A` for:
  1. Splash & Welcome hero composition (concentric orbital wellness rings + floating editorial card layers).
  2. Onboarding Slide 1: Floating journal paper layers.
  3. Onboarding Slide 2: Flowing mood data wave composition.
  4. Onboarding Slide 3: Cryptographic shield & device vault geometry.
  5. Onboarding Slide 4: Connected human support arcs.

### 2.2 Splash, Welcome & 4-Step Editorial Onboarding (`app/index.tsx` & `app/onboarding/index.tsx`)
- **Splash & Welcome View**:
  - Editorial display headline (`"Your space to feel, reflect, and grow."` localized in `rw`/`en`/`fr`), abstract architectural illustration, primary CTA (`"Begin your journey"`) and secondary existing-user CTA (`"I already use Mwizerwa"`), plus inline language selector (`Ikinyarwanda`, `English`, `Français`).
- **4-Screen Onboarding Carousel**:
  - Screen 1: *A space to express yourself* ("Your feelings deserve a space.")
  - Screen 2: *Understand your emotional patterns* ("Get to know how you feel.")
  - Screen 3: *Your privacy comes first* ("Your thoughts. Your privacy.")
  - Screen 4: *Real support matters* ("You don't have to figure everything out alone.")
  - Animated progress pill bar, Back/Continue controls, Skip action, Biometric toggle, and reduced-motion support.

### 2.3 Home Dashboard (`app/(main)/index.tsx`)
- **Editorial Header**: Time-aware greeting (*Good morning / Good afternoon / Good evening* in `rw`/`en`/`fr`), formatted date, subtle shield/lock status pill, and restrained **114** emergency action button.
- **Daily Emotional Check-In**: Interactive `"How are you feeling today?"` selector with custom geometric mood symbols (`Calm / Positive`, `Steady / Neutral`, `Heavy / Difficult`) that logs a quick check-in or launches a pre-tagged reflection without forcing text entry.
- **Asymmetric Bento Quick Actions**: Prominent primary "Write in Journal" hero card paired with "Voice Note", "Breathing (4-4-6)", and "Mood Insights" cards with custom stroke icons.
- **Live Mood Overview & Recent Editorial Timeline**: Driven by real `LocalJournalRepository` records—shows a bespoke empty state when `totalEntries === 0`, and live distribution + compact editorial timeline items when entries exist.

### 2.4 Mood Insights, Time-Series Chart, Donut Breakdown & Mood Calendar (`app/(main)/insights.tsx`)
- **Truthful Time-Series Trend Chart**: Interactive daily/weekly/monthly/custom period selector, truthfulness guard (`>= 3` analyzed entries required), selectable data points with tooltip callouts, and accessible text summary fallback.
- **Segmented / Donut Sentiment Breakdown**: Exact counts and percentages for Positive (`#6BAF7B`), Neutral (`#E6DDD2`), and Negative (`#F2994A`) across analyzed entries.
- **Interactive Mood Calendar Grid**: 28-day / monthly calendar matrix showing subtle mood dots on days with real entries; tapping any day filters and displays the entries recorded on that date.
- **Non-Clinical Insight Cards**: Derived strictly from real local data (e.g., *"Most frequent tone"*, *"Active journaling days"*, *"Weekly entry count"*).
- **Integrated Weekly PDF Report Drawer/Modal**: Explicit per-excerpt checkboxes, personal reflection notes input, live HTML preview card, and native OS share trigger.

### 2.5 Distraction-Free Text Editor, Futuristic Voice Studio & Timeline (`app/(main)/journal.tsx`)
- **Mode Switcher**: Seamless toggle between **Notebook Timeline**, **Distraction-Free Writer**, **Voice Recording Studio**, and **Reading Detail View**.
- **Voice Studio**: Large central tactile recording orb, live 18-bar animated waveform, `MM:SS` duration counter, Pause/Resume, Stop & Vosk Offline Transcribe, Cancel, editable transcript review sheet, and independent *"Delete Audio Only (Keep Text)"* action on saved voice entries.

### 2.6 Immersive Wellness Studio & Verified Rwanda Directory (`app/(main)/resources.tsx`)
- **Immersive 4-4-6 Breathing Studio**: Concentric expanding/contracting breathing rings, live phase countdown (`4s Inhale · 4s Hold · 6s Exhale`), cycle counter, Start/Pause/Reset controls, and completion state.
- **Guided 5-4-3-2-1 Sensory Sequence**: Step-by-step interactive walkthrough with progress bar (`Step 1 of 5` -> `Completion`).
- **52 Kinyarwanda Phrase Library**: Searchable, category-filtered editorial cards with Kinyarwanda original, translation, and expandable non-clinical supportive reflection.
- **12 Verified Rwanda Therapists**: District & language filter pills, verification date badge, and one-tap direct phone/email contact.

### 2.7 Grouped Settings & Privacy Vault (`app/(main)/settings.tsx`)
- Organized into 6 clear editorial sections: **Application Profile & Status**, **Language (`rw`/`en`/`fr`)**, **Security & Biometric Lock**, **Privacy & Optional E2EE Vault**, **Local Data Management (Export / Wipe with Confirmation)**, and **About Mwizerwa AI**.
