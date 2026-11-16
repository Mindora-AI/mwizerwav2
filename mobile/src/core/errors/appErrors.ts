/**
 * Centralized Error Handling & User-Safe Error Translation (Section 10).
 * Categories:
 * - network
 * - database
 * - authentication
 * - permission
 * - validation
 * - audio
 * - ai
 * - pdf
 * - storage
 *
 * Never exposes technical errors (e.g., "SQLITE_BUSY: database is locked") directly to users.
 */

import { getDictionary, type SupportedLanguage } from '../../localization/index.ts';

export type ErrorCategory =
  | 'network'
  | 'database'
  | 'authentication'
  | 'permission'
  | 'validation'
  | 'audio'
  | 'ai'
  | 'pdf'
  | 'storage';

export interface UserFacingError {
  readonly category: ErrorCategory;
  readonly code: string;
  readonly userMessage: string;
  readonly recoverable: boolean;
  readonly preservesUserContent: boolean;
}

export class AppDomainError extends Error {
  public readonly category: ErrorCategory;
  public readonly code: string;
  public readonly recoverable: boolean;
  public readonly preservesUserContent: boolean;

  constructor(params: {
    category: ErrorCategory;
    code: string;
    technicalMessage: string;
    recoverable?: boolean;
    preservesUserContent?: boolean;
  }) {
    super(params.technicalMessage);
    this.name = 'AppDomainError';
    this.category = params.category;
    this.code = params.code;
    this.recoverable = params.recoverable ?? true;
    this.preservesUserContent = params.preservesUserContent ?? true;
  }
}

export function toUserFacingError(
  error: unknown,
  language: SupportedLanguage = 'en',
): UserFacingError {
  const dict = getDictionary(language);
  const rawMessage = error instanceof Error ? error.message : String(error ?? '');
  const upperMsg = rawMessage.toUpperCase();

  if (upperMsg.includes('SQLITE_BUSY') || upperMsg.includes('DATABASE IS LOCKED')) {
    return {
      category: 'database',
      code: 'DB_BUSY',
      userMessage: dict.errors.databaseBusy,
      recoverable: true,
      preservesUserContent: true,
    };
  }

  if (upperMsg.includes('ENOSPC') || upperMsg.includes('SQLITE_FULL') || upperMsg.includes('DISK FULL')) {
    return {
      category: 'storage',
      code: 'STORAGE_FULL',
      userMessage: dict.errors.storageFull,
      recoverable: true,
      preservesUserContent: true,
    };
  }

  if (error instanceof AppDomainError) {
    switch (error.category) {
      case 'network':
        return {
          category: 'network',
          code: error.code,
          userMessage: dict.errors.network,
          recoverable: true,
          preservesUserContent: true,
        };
      case 'database':
        return {
          category: 'database',
          code: error.code,
          userMessage:
            error.code === 'DB_BUSY' ? dict.errors.databaseBusy : dict.errors.databaseGeneral,
          recoverable: error.recoverable,
          preservesUserContent: true,
        };
      case 'authentication':
        return {
          category: 'authentication',
          code: error.code,
          userMessage: dict.errors.authenticationFailed,
          recoverable: true,
          preservesUserContent: true,
        };
      case 'permission':
        return {
          category: 'permission',
          code: error.code,
          userMessage: dict.errors.permissionMicrophoneDenied,
          recoverable: true,
          preservesUserContent: true,
        };
      case 'validation':
        return {
          category: 'validation',
          code: error.code,
          userMessage: dict.errors.validationEmptyEntry,
          recoverable: true,
          preservesUserContent: true,
        };
      case 'audio':
        return {
          category: 'audio',
          code: error.code,
          userMessage: dict.errors.audioRecordingInterrupted,
          recoverable: true,
          preservesUserContent: true,
        };
      case 'ai':
        return {
          category: 'ai',
          code: error.code,
          userMessage: dict.errors.aiAnalysisUnavailable,
          recoverable: true,
          preservesUserContent: true,
        };
      case 'pdf':
        return {
          category: 'pdf',
          code: error.code,
          userMessage: dict.errors.pdfGenerationFailed,
          recoverable: true,
          preservesUserContent: true,
        };
      case 'storage':
        return {
          category: 'storage',
          code: error.code,
          userMessage: dict.errors.storageFull,
          recoverable: true,
          preservesUserContent: true,
        };
    }
  }

  return {
    category: 'database',
    code: 'UNEXPECTED_ERROR',
    userMessage: dict.errors.databaseGeneral,
    recoverable: true,
    preservesUserContent: true,
  };
}
