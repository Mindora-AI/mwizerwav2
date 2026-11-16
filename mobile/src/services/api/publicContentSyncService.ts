/**
 * Offline-First Remote Content Sync & Optional Zero-Knowledge E2EE Backup Service (Section 4.3 & 5.1).
 *
 * Critical Architectural Rules:
 * 1. The mobile application continues functioning 100% when the backend is unavailable.
 * 2. Private journal entries are NEVER uploaded automatically.
 * 3. Optional synchronization is strictly opt-in and encrypts journal content on-device
 *    with AES-256-GCM before upload so the backend only receives opaque ciphertext.
 */

import { AppDomainError } from '../../core/errors/appErrors.ts';
import type { KeyLifecycleManager } from '../../core/security/keyManager.ts';
import type { JournalEntryRecord } from '../../database/repositories/journalRepository.ts';
import type {
  TherapistDirectoryService,
  VerifiedTherapistRecord,
} from '../../features/therapist-directory/therapistDirectoryService.ts';

export interface IHttpTransport {
  request(params: {
    method: 'GET' | 'POST';
    url: string;
    headers?: Record<string, string>;
    body?: string;
    timeoutMs?: number;
  }): Promise<{
    status: number;
    headers: Record<string, string>;
    bodyText: string;
  }>;
}

export class PublicContentAndBackupSyncService {
  private readonly baseUrl: string;
  private readonly transport: IHttpTransport;
  private readonly keyManager: KeyLifecycleManager;
  private readonly therapistDirectory: TherapistDirectoryService;
  private e2eeBackupExplicitlyEnabled = false;

  constructor(params: {
    baseUrl: string;
    transport: IHttpTransport;
    keyManager: KeyLifecycleManager;
    therapistDirectory: TherapistDirectoryService;
  }) {
    this.baseUrl = params.baseUrl.replace(/\/+$/, '');
    this.transport = params.transport;
    this.keyManager = params.keyManager;
    this.therapistDirectory = params.therapistDirectory;
  }

  public setExplicitE2eeBackupOptIn(enabled: boolean): void {
    this.e2eeBackupExplicitlyEnabled = enabled;
  }

  public isE2eeBackupEnabled(): boolean {
    return this.e2eeBackupExplicitlyEnabled;
  }

  /**
   * Attempts an ETag-aware refresh of the therapist directory.
   * If offline or the backend returns 5xx/timeout, gracefully preserves local directory data.
   */
  public async refreshTherapistDirectoryIfOnline(): Promise<{
    status: 'updated' | 'not_modified_304' | 'offline_fallback';
    recordCount: number;
  }> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    const cachedEtag = this.therapistDirectory.getCachedEtag();
    if (cachedEtag) {
      headers['If-None-Match'] = cachedEtag;
    }

    try {
      const response = await this.transport.request({
        method: 'GET',
        url: `${this.baseUrl}/api/v1/therapists`,
        headers,
        timeoutMs: 6000,
      });

      if (response.status === 304) {
        return {
          status: 'not_modified_304',
          recordCount: this.therapistDirectory.listTherapists().length,
        };
      }

      if (response.status === 200) {
        const parsed = JSON.parse(response.bodyText) as {
          data: Array<{
            id: string;
            full_name: string;
            qualification: string;
            facility_name: string;
            district: string;
            province: string;
            phone_number: string;
            email: string | null;
            languages_spoken: Array<'rw' | 'en' | 'fr'>;
            specialties: string[];
            is_verified: boolean;
            verified_at: string;
          }>;
          meta: { last_updated_at: string };
        };

        const mapped: VerifiedTherapistRecord[] = parsed.data.map((r) => ({
          id: r.id,
          fullName: r.full_name,
          qualification: r.qualification,
          facilityName: r.facility_name,
          district: r.district,
          province: r.province,
          phoneNumber: r.phone_number,
          email: r.email,
          languagesSpoken: r.languages_spoken,
          specialties: r.specialties,
          isVerified: r.is_verified,
          verifiedAtIso: r.verified_at,
        }));

        this.therapistDirectory.applyRemoteDirectoryUpdate({
          records: mapped,
          lastUpdatedIso: parsed.meta.last_updated_at,
          etag: response.headers.etag ?? response.headers.ETag ?? '',
        });

        return {
          status: 'updated',
          recordCount: mapped.length,
        };
      }

      return {
        status: 'offline_fallback',
        recordCount: this.therapistDirectory.listTherapists().length,
      };
    } catch {
      return {
        status: 'offline_fallback',
        recordCount: this.therapistDirectory.listTherapists().length,
      };
    }
  }

  /**
   * Pushes an end-to-end encrypted journal backup record ONLY when the user has explicitly opted in.
   */
  public async pushEncryptedJournalBackup(entry: JournalEntryRecord): Promise<{
    clientEntryId: string;
    versionNumber: number;
    encryptedPayloadSent: string;
  }> {
    if (!this.e2eeBackupExplicitlyEnabled) {
      throw new AppDomainError({
        category: 'permission',
        code: 'E2EE_BACKUP_NOT_OPTED_IN',
        technicalMessage:
          'Private journal synchronization is disabled unless explicitly enabled by the user.',
      });
    }

    const vaultToken = await this.keyManager.getOrCreateVaultToken();
    const serializedPlaintext = JSON.stringify({
      id: entry.id,
      title: entry.title,
      content: entry.content,
      language: entry.language,
      userMoodTag: entry.userMoodTag,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt,
    });

    const envelope = await this.keyManager.encryptPayload(serializedPlaintext);
    const requestBody = JSON.stringify({
      client_entry_id: entry.id,
      version_number: entry.version,
      is_deleted: false,
      ciphertext_b64: envelope.ciphertextB64,
      nonce_b64: envelope.ivB64,
      auth_tag_b64: envelope.authTagB64,
      client_updated_at: entry.updatedAt,
    });

    const resp = await this.transport.request({
      method: 'POST',
      url: `${this.baseUrl}/api/v1/synchronization/push`,
      headers: {
        'Content-Type': 'application/json',
        'X-Vault-Token': vaultToken,
        'Idempotency-Key': `idem-${entry.id}-v${entry.version}`,
      },
      body: requestBody,
      timeoutMs: 8000,
    });

    if (resp.status === 409) {
      throw new AppDomainError({
        category: 'network',
        code: 'SYNC_VERSION_CONFLICT',
        technicalMessage: 'Remote backup has a newer or equal version of this record.',
      });
    }

    if (resp.status !== 200) {
      throw new AppDomainError({
        category: 'network',
        code: 'SYNC_UPLOAD_FAILED',
        technicalMessage: `Encrypted backup upload failed with status ${resp.status}.`,
      });
    }

    return {
      clientEntryId: entry.id,
      versionNumber: entry.version,
      encryptedPayloadSent: envelope.ciphertextB64,
    };
  }
}
