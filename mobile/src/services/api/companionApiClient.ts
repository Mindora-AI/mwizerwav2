/**
 * Typed companion API client for conversation, journal acknowledgements,
 * mood trends, exercise recommendations, and community posts.
 *
 * Offline-first: every method times out quickly and throws so callers can
 * fall back to on-device placeholders. Private journal text is never required
 * by these endpoints and must not be uploaded automatically.
 */

import type { WellnessExerciseId } from '../../features/conversation/conversationTypes.ts';
import type { CommunityPost } from '../../features/community/communityFeedService.ts';
import type { SupportedLanguage } from '../../localization/types.ts';
import type { SentimentLabel } from '../ai/sentimentAnalyzer.ts';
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
}

export interface MoodTrendApiResponse {
  readonly source: 'client_local_primary';
  readonly notice: string;
  readonly points: readonly {
    readonly date: string;
    readonly sentiment: SentimentLabel;
    readonly count: number;
  }[];
}

export interface ExerciseRecommendationApiResponse {
  readonly recommended_exercise: WellnessExerciseId | null;
  readonly catalog: readonly WellnessExerciseId[];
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
  private readonly baseUrl: string;
  private readonly transport: IHttpTransport | null;
  private readonly timeoutMs: number;

  constructor(params: {
    readonly baseUrl: string;
    readonly transport?: IHttpTransport | null;
    readonly timeoutMs?: number;
  }) {
    this.baseUrl = params.baseUrl.replace(/\/+$/, '');
    this.transport = params.transport ?? null;
    this.timeoutMs = params.timeoutMs ?? 2500;
  }

  public async sendConversationMessage(input: {
    readonly message: string;
    readonly language: SupportedLanguage;
    readonly sessionId: string;
  }): Promise<ConversationApiReply> {
    const payload = await this.postJson('/api/v1/conversation/messages', {
      message: input.message,
      language: input.language,
      session_id: input.sessionId,
    });
    return payload.data as ConversationApiReply;
  }

  public async acknowledgeJournalSave(input: {
    readonly clientEntryId: string;
    readonly language: SupportedLanguage;
    readonly entryType: 'text' | 'voice';
  }): Promise<JournalAckResponse> {
    const payload = await this.postJson('/api/v1/journal/entries', {
      client_entry_id: input.clientEntryId,
      language: input.language,
      entry_type: input.entryType,
      persist_locally: true,
    });
    return payload.data as JournalAckResponse;
  }

  public async fetchMoodTrends(period: 'daily' | 'weekly' | 'monthly'): Promise<MoodTrendApiResponse> {
    const payload = await this.getJson(`/api/v1/mood/trends?period=${period}`);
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
  ): Promise<{ data: unknown }> {
    if (!this.transport) {
      throw new Error('COMPANION_API_OFFLINE');
    }
    const response = await this.transport.request({
      method,
      url: `${this.baseUrl}${path}`,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
      timeoutMs: this.timeoutMs,
    });
    if (response.status < 200 || response.status >= 300) {
      throw new Error(`COMPANION_API_${response.status}`);
    }
    return JSON.parse(response.bodyText) as { data: unknown };
  }
}
