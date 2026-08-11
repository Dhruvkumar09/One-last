import { NativeTools } from '../native/bridge';

/**
 * Deferred. Driving taps, scrolls and typing needs a real Kotlin
 * AccessibilityService, which is a phase-two piece of work. This exists so the
 * UI can report status and deep-link into Settings without pretending the
 * automation is wired up.
 */
export const AccessibilityManager = {
  get implemented(): boolean {
    return false;
  },

  isEnabled(): Promise<boolean> {
    return NativeTools.isAccessibilityEnabled();
  },

  openSettings(): Promise<void> {
    return NativeTools.openAccessibilitySettings();
  },
};

/** Deferred alongside AccessibilityManager; gestures need the same service. */
export const GestureManager = {
  get implemented(): boolean {
    return false;
  },
};
