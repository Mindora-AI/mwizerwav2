/**
 * Mwizerwa network configuration.
 *
 * Switch backends by editing `mobile/.env` (then restart Expo / rebuild APK):
 *
 *   EXPO_PUBLIC_API_MODE=local|vps|colab
 *   EXPO_PUBLIC_API_BASE_URL=...   # FastAPI (VPS or local) — journals, health, resources
 *   EXPO_PUBLIC_AI_BASE_URL=...    # Optional AI/chat override (Colab ngrok / future GPU host)
 *
 * Model/chat calls use getAiBaseUrl(). Everything else uses getApiBaseUrl().
 * When AI_BASE_URL is empty, chat falls back to the API base URL.
 */

export type ApiMode = 'local' | 'vps' | 'colab';

export interface NetworkConfig {
  readonly mode: ApiMode;
  /** FastAPI public API (VPS / local Docker). */
  readonly apiBaseUrl: string;
  /**
   * AI conversation host.
   * - local/vps: usually same as apiBaseUrl
   * - colab: ngrok (or similar) URL that proxies to your Colab notebook
   */
  readonly aiBaseUrl: string;
  /** Conversation inference can be slow on Colab/CPU — client timeout in ms. */
  readonly aiTimeoutMs: number;
  readonly defaultTimeoutMs: number;
}

function readEnv(key: string): string {
  if (typeof process === 'undefined' || !process.env) {
    return '';
  }
  const value = process.env[key];
  return typeof value === 'string' ? value.trim() : '';
}

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

function parseMode(raw: string): ApiMode {
  const normalized = raw.toLowerCase();
  if (normalized === 'vps' || normalized === 'colab' || normalized === 'local') {
    return normalized;
  }
  return 'local';
}

function readExtraFromConstants(): {
  apiBaseUrl?: string;
  aiBaseUrl?: string;
  apiMode?: string;
} {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Constants = require('expo-constants') as {
      default?: { expoConfig?: { extra?: Record<string, unknown> } };
      expoConfig?: { extra?: Record<string, unknown> };
    };
    const extra =
      Constants.default?.expoConfig?.extra ?? Constants.expoConfig?.extra ?? {};
    return {
      apiBaseUrl:
        typeof extra.apiBaseUrl === 'string' ? extra.apiBaseUrl : undefined,
      aiBaseUrl: typeof extra.aiBaseUrl === 'string' ? extra.aiBaseUrl : undefined,
      apiMode: typeof extra.apiMode === 'string' ? extra.apiMode : undefined,
    };
  } catch {
    return {};
  }
}

function defaultLocalApiUrl(): string {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Platform } = require('react-native') as { Platform: { OS: string } };
    if (Platform.OS === 'android') {
      // Android emulator → host machine loopback
      return 'http://10.0.2.2:8000';
    }
  } catch {
    // unit tests / Node
  }
  return 'http://127.0.0.1:8000';
}

/**
 * Resolve API + AI hosts from env / app.config extra.
 * Call once at startup; rebuild the app after changing .env for release APKs.
 */
export function resolveNetworkConfig(): NetworkConfig {
  const extra = readExtraFromConstants();
  const mode = parseMode(
    readEnv('EXPO_PUBLIC_API_MODE') || extra.apiMode || 'local',
  );

  const apiFromEnv =
    readEnv('EXPO_PUBLIC_API_BASE_URL') ||
    (extra.apiBaseUrl ? extra.apiBaseUrl.trim() : '');
  const aiFromEnv =
    readEnv('EXPO_PUBLIC_AI_BASE_URL') ||
    (extra.aiBaseUrl ? extra.aiBaseUrl.trim() : '');

  const apiBaseUrl = stripTrailingSlash(
    apiFromEnv.length > 0 ? apiFromEnv : defaultLocalApiUrl(),
  );

  // Colab: AI_BASE_URL should be the ngrok HTTPS URL. If missing, fall back to API.
  const aiBaseUrl = stripTrailingSlash(
    aiFromEnv.length > 0 ? aiFromEnv : apiBaseUrl,
  );

  const aiTimeoutRaw = Number(readEnv('EXPO_PUBLIC_AI_TIMEOUT_MS') || '180000');
  const aiTimeoutMs =
    Number.isFinite(aiTimeoutRaw) && aiTimeoutRaw >= 5000 ? aiTimeoutRaw : 180_000;

  return {
    mode,
    apiBaseUrl,
    aiBaseUrl,
    aiTimeoutMs,
    defaultTimeoutMs: 8_000,
  };
}

/** FastAPI VPS / local — non-AI routes. */
export function getApiBaseUrl(): string {
  return resolveNetworkConfig().apiBaseUrl;
}

/**
 * AI / conversation host (Colab ngrok or VPS).
 * MODEL ENDPOINT: chat replies are POSTed to `${aiBaseUrl}/api/v1/conversation/messages`
 */
export function getAiBaseUrl(): string {
  return resolveNetworkConfig().aiBaseUrl;
}

/** @deprecated Prefer getApiBaseUrl() — kept for older imports. */
export function resolveApiBaseUrl(): string {
  return getApiBaseUrl();
}
