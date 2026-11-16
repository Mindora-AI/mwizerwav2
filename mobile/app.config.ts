/**
 * Expo configuration for Mwizerwa AI.
 * Enforces SQLCipher encryption, disables Android unencrypted cloud auto-backup,
 * and configures biometric and microphone permissions.
 */

export interface ExpoAppConfig {
  name: string;
  slug: string;
  version: string;
  scheme: string;
  orientation: 'portrait';
  userInterfaceStyle: 'light';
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
  };
  plugins: Array<string | [string, Record<string, unknown>]>;
  extra: {
    emergencyHotline: string;
    defaultLanguage: 'rw';
    supportedLanguages: readonly ['rw', 'en', 'fr'];
    sqlCipherEnabled: true;
  };
}

const config: ExpoAppConfig = {
  name: 'Mwizerwa AI',
  slug: 'mwizerwa-ai',
  version: '1.0.0',
  scheme: 'mwizerwa',
  orientation: 'portrait',
  userInterfaceStyle: 'light',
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
    'expo-font',
  ],
  extra: {
    emergencyHotline: '114',
    defaultLanguage: 'rw',
    supportedLanguages: ['rw', 'en', 'fr'] as const,
    sqlCipherEnabled: true,
  },
};

export default config;
