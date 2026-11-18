/**
 * Speech-to-text, text-to-speech, and speech-to-speech ports.
 *
 * UI is wired to these interfaces now. Real Vosk / on-device STT / TTS engines
 * can be injected later without changing the conversation composer.
 */

import type { SupportedLanguage } from '../../localization/types.ts';

export interface SpeechToTextResult {
  readonly transcript: string;
  readonly isPlaceholder: boolean;
  readonly language: SupportedLanguage;
}

export interface ISpeechToText {
  start(language: SupportedLanguage): Promise<void>;
  stop(): Promise<SpeechToTextResult>;
  cancel(): void;
}

export interface ITextToSpeech {
  speak(text: string, language: SupportedLanguage): Promise<void>;
  stop(): void;
}

export class PlaceholderSpeechToText implements ISpeechToText {
  private activeLanguage: SupportedLanguage = 'en';
  private listening = false;

  public async start(language: SupportedLanguage): Promise<void> {
    this.activeLanguage = language;
    this.listening = true;
  }

  public async stop(): Promise<SpeechToTextResult> {
    this.listening = false;
    return {
      transcript: '',
      isPlaceholder: true,
      language: this.activeLanguage,
    };
  }

  public cancel(): void {
    this.listening = false;
  }

  public isListening(): boolean {
    return this.listening;
  }
}

export class PlaceholderTextToSpeech implements ITextToSpeech {
  private speaking = false;
  private timer: ReturnType<typeof setTimeout> | null = null;

  public async speak(_text: string, _language: SupportedLanguage): Promise<void> {
    this.speaking = true;
    await new Promise<void>((resolve) => {
      this.timer = setTimeout(() => {
        this.speaking = false;
        this.timer = null;
        resolve();
      }, 1400);
    });
  }

  public stop(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    this.speaking = false;
  }

  public isSpeaking(): boolean {
    return this.speaking;
  }
}
