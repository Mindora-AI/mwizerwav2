# Mwizerwa AI — Mobile Application (React Native / Expo Dev Build)

Offline-first, privacy-focused mental wellness companion designed for Rwanda.

## Key Capabilities
- **100% Offline-First Core**: Onboarding, biometric locking, text & voice journaling, deterministic sentiment mock, mood analytics, weekly PDF export, 52 Kinyarwanda emotional phrases, 12 verified Rwandan therapists, offline wellness exercises, and emergency **114** helpline access all function in airplane mode.
- **SQLCipher & Per-File AES-256-GCM Encryption**: Local SQLite database encrypted with 256-bit SQLCipher; voice recordings encrypted at rest and deletable independently of text entries.
- **Multilingual**: Kinyarwanda (`rw`), English (`en`), and French (`fr`).
- **Design System**: Built with Clash Display and the 6 brand colors (`#0A2239`, `#E6DDD2`, `#6BAF7B`, `#F2994A`, `#94A3B8`, `#F8F7F4`).

## Network / VPS / Colab

See:

- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) — end-to-end APK + VPS + Colab
- [BUILD_APK.md](BUILD_APK.md) — debug/release APK commands
- [COLAB_MODELS.md](COLAB_MODELS.md) — expose Colab models via ngrok
- [.env.example](.env.example) — `EXPO_PUBLIC_API_MODE`, `API_BASE_URL`, `AI_BASE_URL`

```bash
cd mwizerwav1/mobile
cp .env.example .env   # then edit URLs
npx expo start -c
```

## Verification & Testing
```bash
# Strict TypeScript compilation check
tsc --noEmit -p mobile/tsconfig.json

# Run the 15-Scenario Automated Test Suite
node --experimental-strip-types mobile/tests/runMobileTests.ts
```

## Building Android APK / AAB
```bash
# Generate native Android project with SQLCipher enabled
npx expo prebuild --platform android

# Build release APK/AAB via EAS or Gradle
eas build --platform android --profile production
```
