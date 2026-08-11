/** Web fallback for LyraaNative — used when running in a plain browser. */

import type { NativeBridgePlugin } from './bridge';

export const webNative: NativeBridgePlugin = {
  openSettings: async () => ({ ok: true }),
  call: async () => ({ ok: true }),
  sms: async () => ({ ok: true }),
  openCamera: async () => ({ ok: true }),
  openGallery: async () => ({ ok: true }),
  media: async () => ({ ok: true }),
  volume: async () => ({ ok: true }),
  alarm: async () => ({ ok: true }),
  timer: async () => ({ ok: true }),
  calculator: async () => ({ ok: true }),
  flashlight: async () => ({ ok: true }),
  requestIgnoreBatteryOptimization: async () => ({ ok: true }),
  openAutoStartSettings: async () => ({ ok: true }),
  openOverlaySettings: async () => ({ ok: true }),
  openAccessibilitySettings: async () => ({ ok: true }),
  isAccessibilityEnabled: async () => ({ value: false }),
  startForegroundService: async () => ({ ok: true }),
  stopForegroundService: async () => ({ ok: true }),
  setStatusBarStyle: async () => ({ ok: true }),
  addListener: async () => ({ remove: async () => {} }),
};
