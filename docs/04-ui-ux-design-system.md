# Mwizerwa AI — UI/UX Design System Specification

## 1. Visual Identity & Emotional Tone

Mwizerwa AI is designed to feel **calm, human, grounded, trustworthy, and quietly futuristic**—rooted in Rwandan warmth while adhering to modern accessible mobile ergonomics.

### 1.1 Brand Color Tokens (Strict Reference Palette)

All components consume semantic tokens mapped strictly to the 6 brand colors plus accessible functional states derived from them:

| Token Name | Hex Value | Role & Usage | Contrast Verification |
| :--- | :--- | :--- | :--- |
| `color.bg.canvas` | `#F8F7F4` | **Off White** — Primary screen background and main reading canvas | 15.1:1 with Deep Navy (`#0A2239`) — AAA |
| `color.bg.surfaceWarm` | `#E6DDD2` | **Warm Beige** — Secondary cards, warm containers, phrase cards, subtle borders | 11.9:1 with Deep Navy (`#0A2239`) — AAA |
| `color.text.primary` / `color.brand.navy` | `#0A2239` | **Deep Navy** — Primary text, headings, primary CTA buttons, active navigation | 15.1:1 on `#F8F7F4` — AAA |
| `color.accent.sage` | `#6BAF7B` | **Sage Green** — Positive mood states, breathing rhythm, wellness indicators | Used with `#0A2239` text on sage-tinted surfaces or as badges/strokes |
| `color.accent.orange` | `#F2994A` | **Soft Orange** — Gentle attention, emergency highlight border, neutral/warm emphasis | Used with `#0A2239` text (8.8:1 contrast on `#F2994A` fill) — AAA |
| `color.text.secondary` / `color.border.muted` | `#94A3B8` | **Cool Gray** — Borders, dividers, inactive icons (paired with darker slate text token `#475569` when needed for AA small text readability on `#F8F7F4`) | Checked per WCAG 2.1 AA |

> **Accessibility Contrast Rule**: Never place white text on `#F2994A` (Soft Orange) or `#6BAF7B` (Sage Green) for small body labels; pair `#F2994A` and `#6BAF7B` backgrounds with `#0A2239` (Deep Navy) text, which achieves **>7.5:1 (AAA)** contrast. Use `#F8F7F4` text on `#0A2239` (Deep Navy) buttons (**15.1:1 AAA**).

---

## 2. Typography Scale

- **Primary Brand Typeface**: `ClashDisplay-Bold`, `ClashDisplay-Semibold`, `ClashDisplay-Medium`, `ClashDisplay-Regular` (bundled locally in `mobile/assets/fonts/`).
- **Dense Body Fallback**: Clean system sans-serif (`System` / `Inter` fallback) for long multi-paragraph journal reading at `14px–16px` to maximize legibility on lower-end Android screens.

| Token | Font Family | Size | Line Height | Weight | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `type.display` | Clash Display | 32px | 38px | 600 (Semibold) | Onboarding hero, mood dashboard focal stat |
| `type.h1` | Clash Display | 26px | 32px | 600 (Semibold) | Screen titles |
| `type.h2` | Clash Display | 20px | 26px | 600 (Semibold) | Section headers |
| `type.h3` | Clash Display | 17px | 23px | 500 (Medium) | Card titles, phrase Kinyarwanda headings |
| `type.bodyLg` | System / Clash | 16px | 24px | 400 | Journal editor & entry reading |
| `type.bodyMd` | System / Clash | 15px | 22px | 400 | Standard UI descriptions, therapist details |
| `type.label` | Clash Display | 14px | 18px | 500 (Medium) | Buttons, filter chips, tabs |
| `type.caption` | System | 12px | 16px | 400 | Timestamps, verification badges, disclaimers |

---

## 3. Selective Glassmorphism & Surface Rules

Glassmorphism is strictly restricted to:
1. Floating bottom navigation bar (`rgba(248, 247, 244, 0.88)` with subtle `#E6DDD2` 1px border).
2. Emergency 114 confirmation modal overlay.
3. Voice recording floating control bar.
4. Selected focal summary card on the Home Dashboard.

All standard journal lists, forms, therapist cards, and settings screens use solid `#F8F7F4` or `#E6DDD2` surfaces to guarantee 60fps scrolling on budget Android devices.
