/**
 * Expo configuration for Mwizerwa AI.
 * Enforces SQLCipher encryption, disables Android unencrypted cloud auto-backup,
 * configures biometric and microphone permissions, and bundles Clash Display TTF fonts locally.
 *
 * Network hosts come from EXPO_PUBLIC_* env (see mobile/.env.example).
 * Rebuild the APK after changing .env so values are baked into the binary.
 */

export interface ExpoAppConfig {
  name: string;
  slug: string;
  version: string;
  scheme: string;
  orientation: 'portrait';
  userInterfaceStyle: 'automatic';
  newArchEnabled: boolean;
  ios: {
    supportsTablet: boolean;
    bundleIdentifier: string;
    infoPlist: Record<string, string | boolean>;
  };
  android: {
    package: string;
    versionCode: number;
    allowBackup: boolean;
    /** Required for http:// LAN / some ngrok setups during development. Prefer HTTPS on VPS. */
    usesCleartextTraffic: boolean;
    permissions: string[];
    softwareKeyboardLayoutMode?: 'resize' | 'pan';
  };
  plugins: Array<string | [string, Record<string, unknown>]>;
  extra: {
    emergencyHotline: string;
    defaultLanguage: 'rw';
    supportedLanguages: readonly ['rw', 'en', 'fr'];
    sqlCipherEnabled: true;
    apiMode: string;
    apiBaseUrl: string;
    aiBaseUrl: string;
    eas?: { projectId?: string };
  };
}

const apiBaseUrl =
  process.env.EXPO_PUBLIC_API_BASE_URL?.trim() || 'http://127.0.0.1:8000';
const aiBaseUrl =
  process.env.EXPO_PUBLIC_AI_BASE_URL?.trim() || apiBaseUrl;
const apiMode = process.env.EXPO_PUBLIC_API_MODE?.trim() || 'local';

const config: ExpoAppConfig = {
  name: 'Mwizerwa AI',
  slug: 'mwizerwa-ai',
  version: '1.0.0',
  scheme: 'mwizerwa',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  newArchEnabled: true,
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'rw.mwizerwa.companion',
    infoPlist: {
      NSFaceIDUsageDescription:
        'Mwizerwa AI uses Face ID to lock and protect your private encrypted journal on this device.',
      NSMicrophoneUsageDescription:
        'Mwizerwa AI uses the microphone so you can record offline voice journal entries.',
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: 'rw.mwizerwa.companion',
    versionCode: 1,
    allowBackup: false,
    // Allow http during LAN/Colab bring-up. Switch to HTTPS-only for Play Store.
    usesCleartextTraffic: true,
    softwareKeyboardLayoutMode: 'resize',
    permissions: [
      'android.permission.INTERNET',
      'android.permission.ACCESS_NETWORK_STATE',
      'android.permission.RECORD_AUDIO',
      'android.permission.USE_BIOMETRIC',
      'android.permission.USE_FINGERPRINT',
    ],
  },
  plugins: [
    'expo-router',
    [
      'expo-sqlite',
      {
        enableSQLCipher: true,
      },
    ],
    [
      'expo-local-authentication',
      {
        faceIDPermission:
          'Allow Mwizerwa AI to use Face ID to protect your private journal.',
      },
    ],
    [
      'expo-font',
      {
        fonts: [
          './assets/fonts/ClashDisplay-Regular.ttf',
          './assets/fonts/ClashDisplay-Medium.ttf',
          './assets/fonts/ClashDisplay-Semibold.ttf',
          './assets/fonts/ClashDisplay-Bold.ttf',
        ],
      },
    ],
  ],
  extra: {
    emergencyHotline: '114',
    defaultLanguage: 'rw',
    supportedLanguages: ['rw', 'en', 'fr'] as const,
    sqlCipherEnabled: true,
    apiMode,
    apiBaseUrl,
    aiBaseUrl,
  },
};

export default config;
