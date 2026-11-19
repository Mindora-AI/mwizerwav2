/**
 * Typed companion API client for FastAPI backend (+ optional Colab AI host).
 *
 * Offline-first: non-AI calls time out quickly; callers fall back to on-device logic.
 * Journal plaintext is never required for sync endpoints.
 *
 * MODEL ENDPOINTS (change host via EXPO_PUBLIC_AI_BASE_URL without touching UI):
 *   POST {aiBaseUrl}/api/v1/conversation/messages   ← AfriqueQwen / Colab / VPS LLM
 */

import type { WellnessExerciseId } from '../../features/conversation/conversationTypes.ts';
import type { CommunityPost } from '../../features/community/communityFeedService.ts';
import type { SupportedLanguage } from '../../localization/types.ts';
import {
  getAiBaseUrl,
  getApiBaseUrl,
  resolveNetworkConfig,
} from '../../config/env.ts';
import type { SentimentLabel } from '../ai/sentimentAnalyzer.ts';
import type { AppThemeMode } from '../../shared/theme/appTheme.ts';
import type { IHttpTransport } from './publicContentSyncService.ts';

export interface ConversationApiReply {
  readonly reply_text: string;
  readonly recommended_exercise: WellnessExerciseId | null;
  readonly sentiment_placeholder: SentimentLabel;
  readonly is_placeholder: boolean;
  readonly model_version: string;
  readonly session_id: string;
}

export interface JournalAckResponse {
  readonly accepted: boolean;
  readonly storage: 'client_local_primary';
  readonly persist_locally: true;
  readonly client_entry_id?: string;
  readonly sentiment_placeholder?: {
    readonly label: SentimentLabel;
    readonly status: string;
    readonly model_version: string;
  };
}

export interface MoodTrendApiResponse {
  readonly source: string;
  readonly notice: string;
  readonly period?: string;
  readonly points: readonly {
    readonly date: string;
    readonly sentiment: SentimentLabel;
    readonly count: number;
  }[];
  readonly totals?: Record<string, number>;
}

export interface ExerciseRecommendationApiResponse {
  readonly recommended_exercise: WellnessExerciseId | null;
  readonly catalog: readonly WellnessExerciseId[];
}

export interface DeviceProfile {
  readonly device_vault_id: string;
  readonly language: SupportedLanguage;
  readonly theme_mode: AppThemeMode;
  readonly display_name: string | null;
  readonly avatar_data_uri: string | null;
  readonly biometric_enabled: boolean;
  readonly created_at: string;
  readonly updated_at: string;
  readonly last_seen_at: string;
}

export interface SessionAuthResponse {
  readonly authenticated: boolean;
  readonly auth_method: string;
  readonly profile: DeviceProfile;
  readonly ai_ready: boolean;
  readonly notice: string;
}

export interface AppConfigurationResponse {
  readonly [key: string]: unknown;
  readonly supported_languages?: readonly string[];
  readonly content_version?: number;
}

export class FetchHttpTransport implements IHttpTransport {
  public async request(params: {
    method: 'GET' | 'POST';
    url: string;
    headers?: Record<string, string>;
    body?: string;
    timeoutMs?: number;
  }): Promise<{
    status: number;
    headers: Record<string, string>;
    bodyText: string;
  }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? 2500);
    try {
      const response = await fetch(params.url, {
        method: params.method,
        headers: params.headers,
        body: params.body,
        signal: controller.signal,
      });
      const headerMap: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        headerMap[key.toLowerCase()] = value;
      });
      return {
        status: response.status,
        headers: headerMap,
        bodyText: await response.text(),
      };
    } finally {
      clearTimeout(timer);
    }
  }
}

export class CompanionApiClient {
  private baseUrl: string;
  private aiBaseUrl: string;
  private transport: IHttpTransport | null;
  private readonly timeoutMs: number;
  private readonly aiTimeoutMs: number;
  private vaultToken: string | null = null;

  constructor(params?: {
    readonly baseUrl?: string;
    readonly aiBaseUrl?: string;
    readonly transport?: IHttpTransport | null;
    readonly timeoutMs?: number;
    readonly aiTimeoutMs?: number;
  }) {
    const network = resolveNetworkConfig();
    this.baseUrl = (params?.baseUrl ?? network.apiBaseUrl).replace(/\/+$/, '');
    this.aiBaseUrl = (params?.aiBaseUrl ?? network.aiBaseUrl).replace(/\/+$/, '');
    this.transport = params?.transport ?? null;
    this.timeoutMs = params?.timeoutMs ?? network.defaultTimeoutMs;
    this.aiTimeoutMs = params?.aiTimeoutMs ?? network.aiTimeoutMs;
  }

  public setBaseUrl(url: string): void {
    this.baseUrl = url.replace(/\/+$/, '');
  }

  public setAiBaseUrl(url: string): void {
    this.aiBaseUrl = url.replace(/\/+$/, '');
  }

  public getBaseUrl(): string {
    return this.baseUrl;
  }

  public getAiBaseUrl(): string {
    return this.aiBaseUrl;
  }

  public setTransport(transport: IHttpTransport | null): void {
    this.transport = transport;
  }

  public setVaultToken(token: string | null): void {
    this.vaultToken = token;
  }

  public getVaultToken(): string | null {
    return this.vaultToken;
  }

  /** Reload hosts from env/config (e.g. after editing .env in dev). */
  public refreshFromEnv(): void {
    const network = resolveNetworkConfig();
    this.baseUrl = network.apiBaseUrl;
    this.aiBaseUrl = network.aiBaseUrl;
  }

  public async healthCheck(): Promise<boolean> {
    try {
      if (!this.transport) {
        return false;
      }
      const response = await this.transport.request({
        method: 'GET',
        url: `${this.baseUrl}/api/v1/health/live`,
        headers: { Accept: 'application/json' },
        timeoutMs: this.timeoutMs,
      });
      return response.status >= 200 && response.status < 300;
    } catch {
      return false;
    }
  }

  /** Optional: ping the AI host (Colab/ngrok) separately from the VPS. */
  public async aiHealthCheck(): Promise<boolean> {
    try {
      if (!this.transport) {
        return false;
      }
      const response = await this.transport.request({
        method: 'GET',
        url: `${this.aiBaseUrl}/api/v1/health/live`,
        headers: { Accept: 'application/json' },
        timeoutMs: Math.min(this.aiTimeoutMs, 15_000),
      });
      return response.status >= 200 && response.status < 300;
    } catch {
      return false;
    }
  }

  public async fetchConfiguration(): Promise<AppConfigurationResponse> {
    const payload = await this.getJson('/api/v1/configuration');
    return payload.data as AppConfigurationResponse;
  }

  public async registerSession(input: {
    readonly language: SupportedLanguage;
    readonly themeMode: AppThemeMode;
    readonly biometricEnabled: boolean;
    readonly displayName?: string | null;
  }): Promise<SessionAuthResponse> {
    const payload = await this.postJson('/api/v1/profile/session', {
      language: input.language,
      theme_mode: input.themeMode,
      biometric_enabled: input.biometricEnabled,
      display_name: input.displayName ?? null,
    });
    return payload.data as SessionAuthResponse;
  }

  public async fetchProfile(): Promise<DeviceProfile | null> {
    const payload = await this.getJson('/api/v1/profile');
    const data = payload.data as { profile?: DeviceProfile | null; exists?: boolean };
    return data.profile ?? null;
  }

  public async updateProfile(input: {
    readonly language?: SupportedLanguage;
    readonly themeMode?: AppThemeMode;
    readonly displayName?: string | null;
    readonly avatarDataUri?: string | null;
    readonly biometricEnabled?: boolean;
  }): Promise<DeviceProfile> {
    const payload = await this.postJson('/api/v1/profile', {
      language: input.language,
      theme_mode: input.themeMode,
      display_name: input.displayName,
      avatar_data_uri: input.avatarDataUri,
      biometric_enabled: input.biometricEnabled,
    });
    const data = payload.data as { profile: DeviceProfile };
    return data.profile;
  }

  /**
   * MODEL ENDPOINT — conversation / check-in reply.
   * Hits AI_BASE_URL so Colab ngrok can serve the LLM while the VPS serves the rest.
   */
  public async sendConversationMessage(input: {
    readonly message: string;
    readonly language: SupportedLanguage;
    readonly sessionId: string;
  }): Promise<ConversationApiReply> {
    const payload = await this.request(
      'POST',
      '/api/v1/conversation/messages',
      {
        message: input.message,
        language: input.language,
        session_id: input.sessionId,
      },
      this.aiTimeoutMs,
      this.aiBaseUrl,
    );
    return payload.data as ConversationApiReply;
  }

  public async acknowledgeJournalSave(input: {
    readonly clientEntryId: string;
    readonly language: SupportedLanguage;
    readonly entryType: 'text' | 'voice';
    readonly content?: string;
  }): Promise<JournalAckResponse> {
    const payload = await this.postJson('/api/v1/journal/entries', {
      client_entry_id: input.clientEntryId,
      language: input.language,
      entry_type: input.entryType,
      persist_locally: true,
      content: input.content,
    });
    return payload.data as JournalAckResponse;
  }

  public async fetchMoodTrends(period: 'daily' | 'weekly' | 'monthly'): Promise<MoodTrendApiResponse> {
    const payload = await this.getJson(`/api/v1/mood/trends?period=${period}`);
    return payload.data as MoodTrendApiResponse;
  }

  public async submitMoodAggregates(input: {
    readonly period: 'daily' | 'weekly' | 'monthly';
    readonly points: readonly {
      readonly date: string;
      readonly sentiment: SentimentLabel;
      readonly count: number;
    }[];
  }): Promise<MoodTrendApiResponse> {
    const payload = await this.postJson('/api/v1/mood/trends', {
      period: input.period,
      points: input.points,
    });
    return payload.data as MoodTrendApiResponse;
  }

  public async fetchExerciseRecommendation(input: {
    readonly text: string;
    readonly language: SupportedLanguage;
  }): Promise<ExerciseRecommendationApiResponse> {
    const encoded = encodeURIComponent(input.text);
    const payload = await this.getJson(
      `/api/v1/exercises/recommendations?language=${input.language}&text=${encoded}`,
    );
    return payload.data as ExerciseRecommendationApiResponse;
  }

  public async fetchCommunityPosts(): Promise<readonly CommunityPost[]> {
    const payload = await this.getJson('/api/v1/community/posts');
    const data = payload.data as { posts?: readonly CommunityPost[] };
    return data.posts ?? [];
  }

  private async getJson(path: string): Promise<{ data: unknown }> {
    return this.request('GET', path);
  }

  private async postJson(path: string, body: Record<string, unknown>): Promise<{ data: unknown }> {
    return this.request('POST', path, body);
  }

  private async request(
    method: 'GET' | 'POST',
    path: string,
    body?: Record<string, unknown>,
    timeoutMs?: number,
    hostOverride?: string,
  ): Promise<{ data: unknown }> {
    if (!this.transport) {
      throw new Error('COMPANION_API_OFFLINE');
    }
    const host = (hostOverride ?? this.baseUrl).replace(/\/+$/, '');
    const headers: Record<string, string> = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    };
    if (this.vaultToken) {
      headers['X-Vault-Token'] = this.vaultToken;
    }
    const response = await this.transport.request({
      method,
      url: `${host}${path}`,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      timeoutMs: timeoutMs ?? this.timeoutMs,
    });
    if (response.status < 200 || response.status >= 300) {
      throw new Error(`COMPANION_API_${response.status}`);
    }
    try {
      return JSON.parse(response.bodyText) as { data: unknown };
    } catch {
      throw new Error('COMPANION_API_INVALID_JSON');
    }
  }
}

/** @deprecated Use getApiBaseUrl from config/env.ts */
export function resolveApiBaseUrl(): string {
  return getApiBaseUrl();
}

export { getAiBaseUrl, getApiBaseUrl };
