/**
 * Expo configuration for Mwizerwa AI.
 * Enforces SQLCipher encryption, disables Android unencrypted cloud auto-backup,
 * configures biometric and microphone permissions, and bundles Clash Display TTF fonts locally.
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
    allowBackup: boolean;
    permissions: string[];
    softwareKeyboardLayoutMode?: 'resize' | 'pan';
  };
  plugins: Array<string | [string, Record<string, unknown>]>;
  extra: {
    emergencyHotline: string;
    defaultLanguage: 'rw';
    supportedLanguages: readonly ['rw', 'en', 'fr'];
    sqlCipherEnabled: true;
    apiBaseUrl: string;
  };
}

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
    allowBackup: false,
    softwareKeyboardLayoutMode: 'resize',
    permissions: [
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
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://127.0.0.1:8000',
  },
};

export default config;
