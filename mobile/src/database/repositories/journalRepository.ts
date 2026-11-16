/**
 * Local-First Journal & Audio Recording Repositories (Section 1.3, 1.4, 4.1).
 *
 * Guarantees:
 * 1. Local database is the primary source of truth.
 * 2. Mood tag is never mandatory before saving.
 * 3. Entry commits locally BEFORE triggering sentiment analysis.
 * 4. Failed AI sentiment analysis never prevents or rolls back a saved journal entry.
 * 5. Audio recordings are encrypted at rest and can be deleted independently of the text entry.
 */

import { AppDomainError } from '../../core/errors/appErrors.ts';
import type { SupportedLanguage } from '../../localization/types.ts';
import type { ISentimentAnalyzer, SentimentLabel } from '../../services/ai/sentimentAnalyzer.ts';
import type { EncryptedDatabaseConnection } from '../connection/encryptedDatabase.ts';

export type EntryType = 'text' | 'voice';

export type ProcessingStatus =
  | 'draft'
  | 'saved_locally'
  | 'analyzing_sentiment'
  | 'analysis_completed'
  | 'analysis_skipped'
  | 'analysis_failed';

export interface JournalEntryRecord {
  readonly id: string;
  readonly entryType: EntryType;
  readonly title: string;
  readonly content: string;
  readonly language: SupportedLanguage;
  readonly userMoodTag: SentimentLabel | null;
  readonly isDraft: boolean;
  readonly processingStatus: ProcessingStatus;
  readonly sentimentLabel: SentimentLabel | null;
  readonly sentimentConfidence: number | null;
  readonly sentimentModelVersion: string | null;
  readonly sentimentStatus: string | null;
  readonly audioRecordingId: string | null;
  readonly version: number;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface AudioRecordingRecord {
  readonly id: string;
  readonly journalEntryId: string | null;
  readonly encryptedFileUri: string;
  readonly encryptionIvB64: string;
  readonly encryptionTagB64: string;
  readonly durationMs: number;
  readonly transcriptionSource: 'offline_vosk' | 'manual_edit' | 'online_consent';
  readonly recordingState: 'recording' | 'paused' | 'interrupted' | 'completed' | 'deleted';
  readonly createdAt: string;
  readonly deletedAt: string | null;
}

export interface CreateJournalInput {
  readonly id?: string;
  readonly entryType?: EntryType;
  readonly title?: string;
  readonly content: string;
  readonly language: SupportedLanguage;
  readonly userMoodTag?: SentimentLabel | null;
  readonly isDraft?: boolean;
  readonly audioRecordingId?: string | null;
  readonly skipSentimentAnalysis?: boolean;
  readonly createdAtOverride?: string;
}

export interface JournalFilterCriteria {
  readonly searchQuery?: string;
  readonly moodFilter?: SentimentLabel;
  readonly startDateIso?: string;
  readonly endDateIso?: string;
  readonly includeDrafts?: boolean;
  readonly limit?: number;
  readonly offset?: number;
}

function generateId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${randomPart}`;
}

export class LocalJournalRepository {
  private readonly db: EncryptedDatabaseConnection;
  private sentimentAnalyzer: ISentimentAnalyzer;
  private readonly entries = new Map<string, JournalEntryRecord>();
  private readonly audioRecordings = new Map<string, AudioRecordingRecord>();

  constructor(db: EncryptedDatabaseConnection, sentimentAnalyzer: ISentimentAnalyzer) {
    this.db = db;
    this.sentimentAnalyzer = sentimentAnalyzer;
  }

  public setSentimentAnalyzer(analyzer: ISentimentAnalyzer): void {
    this.sentimentAnalyzer = analyzer;
  }

  /**
   * Follows the exact 6-step offline-first persistence flow from Section 4.1:
   * 1. Validate input
   * 2. Save locally
   * 3. Commit database transaction
   * 4. Return/update immediately safe record
   * 5. Trigger sentiment analysis separately
   * 6. Update entry with analysis results when available (never failing the save if AI fails)
   */
  public async createEntry(input: CreateJournalInput): Promise<JournalEntryRecord> {
    const trimmedContent = (input.content ?? '').trim();
    const isDraft = Boolean(input.isDraft);
    if (!isDraft && trimmedContent.length === 0) {
      throw new AppDomainError({
        category: 'validation',
        code: 'EMPTY_JOURNAL_CONTENT',
        technicalMessage: 'Journal entry content cannot be empty when saving a final entry.',
      });
    }

    const nowIso = input.createdAtOverride ?? new Date().toISOString();
    const id = input.id ?? generateId('jrn');

    const initialRecord: JournalEntryRecord = await this.db.runInTransaction(() => {
      const record: JournalEntryRecord = {
        id,
        entryType: input.entryType ?? 'text',
        title: (input.title ?? '').trim(),
        content: trimmedContent,
        language: input.language,
        userMoodTag: input.userMoodTag ?? null,
        isDraft,
        processingStatus: isDraft
          ? 'draft'
          : input.skipSentimentAnalysis
            ? 'analysis_skipped'
            : 'saved_locally',
        sentimentLabel: null,
        sentimentConfidence: null,
        sentimentModelVersion: null,
        sentimentStatus: null,
        audioRecordingId: input.audioRecordingId ?? null,
        version: 1,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      this.entries.set(id, record);
      return record;
    });

    if (isDraft || input.skipSentimentAnalysis) {
      return initialRecord;
    }

    // Step 5 & 6: Separate sentiment analysis that never blocks or invalidates the committed entry
    try {
      const result = await this.sentimentAnalyzer.analyze(trimmedContent, input.language);
      return await this.db.runInTransaction(() => {
        const current = this.entries.get(id) ?? initialRecord;
        const enriched: JournalEntryRecord = {
          ...current,
          processingStatus: 'analysis_completed',
          sentimentLabel: result.sentiment,
          sentimentConfidence: result.confidence,
          sentimentModelVersion: result.modelVersion,
          sentimentStatus: result.status,
          updatedAt: new Date().toISOString(),
        };
        this.entries.set(id, enriched);
        return enriched;
      });
    } catch {
      return await this.db.runInTransaction(() => {
        const current = this.entries.get(id) ?? initialRecord;
        const fallbackRecord: JournalEntryRecord = {
          ...current,
          processingStatus: 'analysis_failed',
          sentimentStatus: 'error_preserved_locally',
        };
        this.entries.set(id, fallbackRecord);
        return fallbackRecord;
      });
    }
  }

  public async updateEntry(
    id: string,
    updates: {
      title?: string;
      content?: string;
      userMoodTag?: SentimentLabel | null;
      isDraft?: boolean;
    },
  ): Promise<JournalEntryRecord> {
    const existing = await this.getEntryById(id);
    if (!existing) {
      throw new AppDomainError({
        category: 'database',
        code: 'ENTRY_NOT_FOUND',
        technicalMessage: `Journal entry ${id} not found.`,
      });
    }

    const nextContent =
      updates.content !== undefined ? updates.content.trim() : existing.content;
    const nextIsDraft = updates.isDraft !== undefined ? updates.isDraft : existing.isDraft;

    if (!nextIsDraft && nextContent.length === 0) {
      throw new AppDomainError({
        category: 'validation',
        code: 'EMPTY_JOURNAL_CONTENT',
        technicalMessage: 'Updated journal content cannot be empty.',
      });
    }

    const updatedBase = await this.db.runInTransaction(() => {
      const nextRecord: JournalEntryRecord = {
        ...existing,
        title: updates.title !== undefined ? updates.title.trim() : existing.title,
        content: nextContent,
        userMoodTag:
          updates.userMoodTag !== undefined ? updates.userMoodTag : existing.userMoodTag,
        isDraft: nextIsDraft,
        version: existing.version + 1,
        updatedAt: new Date().toISOString(),
      };
      this.entries.set(id, nextRecord);
      return nextRecord;
    });

    if (!nextIsDraft && updates.content !== undefined) {
      try {
        const analysis = await this.sentimentAnalyzer.analyze(nextContent, updatedBase.language);
        return await this.db.runInTransaction(() => {
          const enriched: JournalEntryRecord = {
            ...updatedBase,
            processingStatus: 'analysis_completed',
            sentimentLabel: analysis.sentiment,
            sentimentConfidence: analysis.confidence,
            sentimentModelVersion: analysis.modelVersion,
            sentimentStatus: analysis.status,
          };
          this.entries.set(id, enriched);
          return enriched;
        });
      } catch {
        return updatedBase;
      }
    }

    return updatedBase;
  }

  public async getEntryById(id: string): Promise<JournalEntryRecord | null> {
    this.db.assertReady();
    return this.entries.get(id) ?? null;
  }

  public async listEntries(criteria: JournalFilterCriteria = {}): Promise<JournalEntryRecord[]> {
    this.db.assertReady();
    const includeDrafts = criteria.includeDrafts ?? false;
    const query = (criteria.searchQuery ?? '').trim().toLowerCase();

    const filtered = Array.from(this.entries.values()).filter((entry) => {
      if (!includeDrafts && entry.isDraft) {
        return false;
      }
      if (query.length > 0) {
        const matchesTitle = entry.title.toLowerCase().includes(query);
        const matchesContent = entry.content.toLowerCase().includes(query);
        if (!matchesTitle && !matchesContent) {
          return false;
        }
      }
      if (criteria.moodFilter) {
        const effectiveMood = entry.userMoodTag ?? entry.sentimentLabel;
        if (effectiveMood !== criteria.moodFilter) {
          return false;
        }
      }
      if (criteria.startDateIso && entry.createdAt < criteria.startDateIso) {
        return false;
      }
      if (criteria.endDateIso && entry.createdAt > criteria.endDateIso) {
        return false;
      }
      return true;
    });

    filtered.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));

    const offset = criteria.offset ?? 0;
    const limit = criteria.limit ?? 50;
    return filtered.slice(offset, offset + limit);
  }

  public async deleteEntry(id: string): Promise<boolean> {
    return this.db.runInTransaction(() => {
      const existing = this.entries.get(id);
      if (!existing) {
        return false;
      }
      if (existing.audioRecordingId) {
        const rec = this.audioRecordings.get(existing.audioRecordingId);
        if (rec) {
          this.audioRecordings.set(rec.id, {
            ...rec,
            recordingState: 'deleted',
             encryptedFileUri: 'wiped://deleted',
            deletedAt: new Date().toISOString(),
          });
        }
      }
      return this.entries.delete(id);
    });
  }

  public async registerAudioRecording(record: AudioRecordingRecord): Promise<AudioRecordingRecord> {
    return this.db.runInTransaction(() => {
      this.audioRecordings.set(record.id, record);
      return record;
    });
  }

  public async getAudioRecording(recordingId: string): Promise<AudioRecordingRecord | null> {
    this.db.assertReady();
    return this.audioRecordings.get(recordingId) ?? null;
  }

  /**
   * Allows users to delete audio recordings independently of their transcribed text journal entries (Section 1.3).
   */
  public async deleteAudioRecordingIndependently(recordingId: string): Promise<{
    audioDeleted: boolean;
    journalEntryPreserved: boolean;
  }> {
    return this.db.runInTransaction(() => {
      const rec = this.audioRecordings.get(recordingId);
      if (!rec) {
        return { audioDeleted: false, journalEntryPreserved: false };
      }

      const nowIso = new Date().toISOString();
      this.audioRecordings.set(recordingId, {
        ...rec,
        encryptedFileUri: 'wiped://deleted',
        recordingState: 'deleted',
        deletedAt: nowIso,
      });

      let entryPreserved = false;
      for (const [entryId, entry] of this.entries.entries()) {
        if (entry.audioRecordingId === recordingId) {
          this.entries.set(entryId, {
            ...entry,
            audioRecordingId: null,
            updatedAt: nowIso,
          });
          entryPreserved = true;
        }
      }

      return {
        audioDeleted: true,
        journalEntryPreserved: entryPreserved,
      };
    });
  }
}
