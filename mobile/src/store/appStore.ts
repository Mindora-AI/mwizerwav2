/**
 * Lightweight Application State Store for Mwizerwa AI.
 * Coordinates language preference (rw/en/fr), offline connectivity indicator,
 * onboarding state, biometric lock status, and emergency modal visibility.
 */

import { getDictionary, type SupportedLanguage, type TranslationDictionary } from '../localization/index.ts';

export interface AppGlobalState {
  readonly language: SupportedLanguage;
  readonly isOnboardingCompleted: boolean;
  readonly isSessionLocked: boolean;
  readonly isOfflineMode: boolean;
  readonly isEmergencyModalVisible: boolean;
  readonly e2eeBackupOptIn: boolean;
}

type StateListener = (state: AppGlobalState) => void;

export class MwizerwaAppStore {
  private state: AppGlobalState = {
    language: 'rw',
    isOnboardingCompleted: false,
    isSessionLocked: false,
    isOfflineMode: false,
    isEmergencyModalVisible: false,
    e2eeBackupOptIn: false,
  };

  private readonly listeners = new Set<StateListener>();

  public getState(): AppGlobalState {
    return this.state;
  }

  public getTranslations(): TranslationDictionary {
    return getDictionary(this.state.language);
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }

  public setLanguage(language: SupportedLanguage): void {
    this.state = { ...this.state, language };
    this.emit();
  }

  public completeOnboarding(): void {
    this.state = { ...this.state, isOnboardingCompleted: true };
    this.emit();
  }

  public setSessionLocked(locked: boolean): void {
    this.state = { ...this.state, isSessionLocked: locked };
    this.emit();
  }

  public setOfflineMode(isOffline: boolean): void {
    this.state = { ...this.state, isOfflineMode: isOffline };
    this.emit();
  }

  public setEmergencyModalVisible(visible: boolean): void {
    this.state = { ...this.state, isEmergencyModalVisible: visible };
    this.emit();
  }

  public setE2eeBackupOptIn(enabled: boolean): void {
    this.state = { ...this.state, e2eeBackupOptIn: enabled };
    this.emit();
  }
}

export const globalAppStore = new MwizerwaAppStore();
