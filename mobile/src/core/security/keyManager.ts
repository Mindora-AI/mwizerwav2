/**
 * Local Encryption & Key Lifecycle Management (Section 6.1).
 * - Generates cryptographically secure 256-bit keys for SQLCipher and AES-256-GCM file encryption.
 * - Stores keys exclusively in OS-backed SecureStore (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`), never in plaintext prefs.
 * - Gates key access behind biometric/session unlock state.
 * - Encrypts audio recordings at rest and E2EE backup envelopes on-device.
 */

import { AppDomainError } from '../errors/appErrors.ts';

export interface ISecureKeyStore {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
}

export interface EncryptedBlobEnvelope {
  readonly ciphertextB64: string;
  readonly ivB64: string;
  readonly authTagB64: string;
  readonly algorithm: 'AES-256-GCM';
}

const DB_MASTER_KEY_ALIAS = 'mwizerwa.sqlcipher.master_key.v1';
const AUDIO_KEY_ALIAS = 'mwizerwa.audio.aes_gcm_key.v1';
const VAULT_TOKEN_ALIAS = 'mwizerwa.sync.vault_token.v1';

function generateSecureHex(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    throw new AppDomainError({
      category: 'authentication',
      code: 'CSPRNG_UNAVAILABLE',
      technicalMessage: 'Cryptographically secure random number generator is unavailable.',
    });
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array<ArrayBuffer> {
  const clean = hex.trim();
  const out = new Uint8Array(new ArrayBuffer(clean.length / 2));
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) {
    binary += String.fromCharCode(b);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const out = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export class InMemorySecureKeyStore implements ISecureKeyStore {
  private readonly store = new Map<string, string>();

  public async getItemAsync(key: string): Promise<string | null> {
    return this.store.get(key) ?? null;
  }

  public async setItemAsync(key: string, value: string): Promise<void> {
    this.store.set(key, value);
  }

  public async deleteItemAsync(key: string): Promise<void> {
    this.store.delete(key);
  }
}

export class KeyLifecycleManager {
  private readonly secureStore: ISecureKeyStore;
  private isSessionUnlocked: boolean;

  constructor(secureStore: ISecureKeyStore, initiallyUnlocked = true) {
    this.secureStore = secureStore;
    this.isSessionUnlocked = initiallyUnlocked;
  }

  public lockSession(): void {
    this.isSessionUnlocked = false;
  }

  public unlockSession(): void {
    this.isSessionUnlocked = true;
  }

  public getUnlockState(): boolean {
    return this.isSessionUnlocked;
  }

  private assertUnlocked(): void {
    if (!this.isSessionUnlocked) {
      throw new AppDomainError({
        category: 'authentication',
        code: 'SESSION_LOCKED',
        technicalMessage: 'Protected encryption keys cannot be accessed while the application is locked.',
      });
    }
  }

  /**
   * Retrieves or provisions the 256-bit (64 hex char) SQLCipher database master key.
   */
  public async getOrCreateDatabaseKey(): Promise<string> {
    this.assertUnlocked();
    let existing = await this.secureStore.getItemAsync(DB_MASTER_KEY_ALIAS);
    if (!existing || existing.length < 64) {
      existing = generateSecureHex(32);
      await this.secureStore.setItemAsync(DB_MASTER_KEY_ALIAS, existing);
    }
    return existing;
  }

  /**
   * Retrieves or provisions the 256-bit AES-GCM key used for per-file audio encryption and E2EE sync.
   */
  public async getOrCreateAudioAndBackupKey(): Promise<string> {
    this.assertUnlocked();
    let existing = await this.secureStore.getItemAsync(AUDIO_KEY_ALIAS);
    if (!existing || existing.length < 64) {
      existing = generateSecureHex(32);
      await this.secureStore.setItemAsync(AUDIO_KEY_ALIAS, existing);
    }
    return existing;
  }

  /**
   * Retrieves or provisions the anonymous high-entropy vault token for optional E2EE backup.
   */
  public async getOrCreateVaultToken(): Promise<string> {
    this.assertUnlocked();
    let token = await this.secureStore.getItemAsync(VAULT_TOKEN_ALIAS);
    if (!token || token.length < 32) {
      token = `vlt_${generateSecureHex(24)}`;
      await this.secureStore.setItemAsync(VAULT_TOKEN_ALIAS, token);
    }
    return token;
  }

  /**
   * Encrypts sensitive UTF-8 payload (audio buffer or E2EE journal JSON) using WebCrypto AES-256-GCM.
   */
  public async encryptPayload(plaintext: string): Promise<EncryptedBlobEnvelope> {
    this.assertUnlocked();
    const keyHex = await this.getOrCreateAudioAndBackupKey();
    const keyBytes = hexToBytes(keyHex);
    const ivBytes = hexToBytes(generateSecureHex(12)); // 96-bit IV for AES-GCM
    const rawEncoded = new TextEncoder().encode(plaintext);
    const encodedData = new Uint8Array(new ArrayBuffer(rawEncoded.byteLength));
    encodedData.set(rawEncoded);

    const cryptoKey = await globalThis.crypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'AES-GCM' },
      false,
      ['encrypt'],
    );

    const encryptedBuffer = new Uint8Array(
      await globalThis.crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: ivBytes, tagLength: 128 },
        cryptoKey,
        encodedData,
      ),
    );

    // WebCrypto appends the 16-byte authentication tag at the end of the ciphertext
    const tagStart = encryptedBuffer.length - 16;
    const ciphertextBytes = encryptedBuffer.slice(0, tagStart);
    const authTagBytes = encryptedBuffer.slice(tagStart);

    return {
      ciphertextB64: bytesToBase64(ciphertextBytes),
      ivB64: bytesToBase64(ivBytes),
      authTagB64: bytesToBase64(authTagBytes),
      algorithm: 'AES-256-GCM',
    };
  }

  /**
   * Decrypts an AES-256-GCM envelope and verifies its 128-bit authentication tag.
   */
  public async decryptPayload(envelope: EncryptedBlobEnvelope): Promise<string> {
    this.assertUnlocked();
    const keyHex = await this.getOrCreateAudioAndBackupKey();
    const keyBytes = hexToBytes(keyHex);
    const ivBytes = base64ToBytes(envelope.ivB64);
    const ciphertextBytes = base64ToBytes(envelope.ciphertextB64);
    const authTagBytes = base64ToBytes(envelope.authTagB64);

    const combined = new Uint8Array(new ArrayBuffer(ciphertextBytes.length + authTagBytes.length));
    combined.set(ciphertextBytes, 0);
    combined.set(authTagBytes, ciphertextBytes.length);

    const cryptoKey = await globalThis.crypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'AES-GCM' },
      false,
      ['decrypt'],
    );

    try {
      const decryptedBuffer = await globalThis.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: ivBytes, tagLength: 128 },
        cryptoKey,
        combined,
      );
      return new TextDecoder().decode(decryptedBuffer);
    } catch {
      throw new AppDomainError({
        category: 'authentication',
        code: 'DECRYPTION_AUTH_TAG_FAILED',
        technicalMessage: 'Encrypted data integrity check failed.',
      });
    }
  }

  /**
   * Cryptographic erasure of all device keys when the user chooses to wipe all local data.
   */
  public async destroyAllKeys(): Promise<void> {
    await this.secureStore.deleteItemAsync(DB_MASTER_KEY_ALIAS);
    await this.secureStore.deleteItemAsync(AUDIO_KEY_ALIAS);
    await this.secureStore.deleteItemAsync(VAULT_TOKEN_ALIAS);
    this.isSessionUnlocked = false;
  }
}
