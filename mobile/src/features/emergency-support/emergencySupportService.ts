/**
 * Emergency Support Controller — Rwanda Mental Health Helpline 114 (Section 1.11).
 *
 * Critical safety requirements:
 * - Clearly displays Rwanda's mental health helpline: 114.
 * - Requires explicit user confirmation before initiating a dialer call.
 * - Never silently initiates calls.
 * - Works 100% offline.
 * - Provides an alternative offline emergency information fallback if calling is unavailable on the device.
 */

import { getDictionary, type SupportedLanguage } from '../../localization/index.ts';

export const RWANDA_EMERGENCY_HOTLINE = '114';
export const RWANDA_EMERGENCY_DIALER_URI = 'tel:114';

export interface EmergencyCallOutcome {
  readonly status: 'confirmation_required' | 'dialer_opened' | 'fallback_screen_displayed';
  readonly hotlineNumber: '114';
  readonly dialerUri: 'tel:114';
  readonly fallbackInstructions?: {
    readonly title: string;
    readonly body: string;
  };
}

export interface IDialerLauncher {
  canOpenDialer(uri: string): Promise<boolean>;
  openDialer(uri: string): Promise<void>;
}

export class EmergencySupportService {
  private readonly dialerLauncher: IDialerLauncher;
  private pendingConfirmation = false;

  constructor(dialerLauncher?: IDialerLauncher) {
    this.dialerLauncher = dialerLauncher ?? {
      canOpenDialer: async () => true,
      openDialer: async () => undefined,
    };
  }

  /**
   * Step 1: User taps the persistent Emergency 114 button.
   * Always requests confirmation first—never silently dials.
   */
  public requestEmergencyCall(): EmergencyCallOutcome {
    this.pendingConfirmation = true;
    return {
      status: 'confirmation_required',
      hotlineNumber: RWANDA_EMERGENCY_HOTLINE,
      dialerUri: RWANDA_EMERGENCY_DIALER_URI,
    };
  }

  public cancelEmergencyCall(): void {
    this.pendingConfirmation = false;
  }

  /**
   * Step 2: Only after explicit user confirmation (`userConfirmed === true`), opens the native OS dialer.
   * If calling is unavailable, returns offline fallback instructions.
   */
  public async confirmAndOpenDialer(
    userConfirmed: boolean,
    language: SupportedLanguage = 'rw',
  ): Promise<EmergencyCallOutcome> {
    if (!userConfirmed || !this.pendingConfirmation) {
      return {
        status: 'confirmation_required',
        hotlineNumber: RWANDA_EMERGENCY_HOTLINE,
        dialerUri: RWANDA_EMERGENCY_DIALER_URI,
      };
    }

    this.pendingConfirmation = false;
    const dict = getDictionary(language);

    try {
      const supported = await this.dialerLauncher.canOpenDialer(RWANDA_EMERGENCY_DIALER_URI);
      if (!supported) {
        return {
          status: 'fallback_screen_displayed',
          hotlineNumber: RWANDA_EMERGENCY_HOTLINE,
          dialerUri: RWANDA_EMERGENCY_DIALER_URI,
          fallbackInstructions: {
            title: dict.emergency.dialerUnavailableFallbackTitle,
            body: dict.emergency.dialerUnavailableFallbackBody,
          },
        };
      }

      await this.dialerLauncher.openDialer(RWANDA_EMERGENCY_DIALER_URI);
      return {
        status: 'dialer_opened',
        hotlineNumber: RWANDA_EMERGENCY_HOTLINE,
        dialerUri: RWANDA_EMERGENCY_DIALER_URI,
      };
    } catch {
      return {
        status: 'fallback_screen_displayed',
        hotlineNumber: RWANDA_EMERGENCY_HOTLINE,
        dialerUri: RWANDA_EMERGENCY_DIALER_URI,
        fallbackInstructions: {
          title: dict.emergency.dialerUnavailableFallbackTitle,
          body: dict.emergency.dialerUnavailableFallbackBody,
        },
      };
    }
  }
}
