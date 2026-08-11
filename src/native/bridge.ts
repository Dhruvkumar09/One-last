/**
 * Bridge to the Kotlin `LyraaNativePlugin`. Every method resolves immediately;
 * failures come back as { ok: false, error } instead of throwing.
 */
import { registerPlugin, Capacitor, type PluginListenerHandle } from '@capacitor/core';

export interface NativeBridgePlugin {
  openSettings(pane: string): Promise<{ ok: boolean; error?: string }>;
  call(number: string): Promise<{ ok: boolean; error?: string }>;
  sms(number: string, text: string): Promise<{ ok: boolean; error?: string }>;
  openCamera(): Promise<{ ok: boolean; error?: string }>;
  openGallery(): Promise<{ ok: boolean; error?: string }>;
  media(action: string): Promise<{ ok: boolean; error?: string }>;
  volume(direction: string, steps: number): Promise<{ ok: boolean; error?: string }>;
  alarm(hour: number, minute: number, label: string): Promise<{ ok: boolean; error?: string }>;
  timer(seconds: number): Promise<{ ok: boolean; error?: string }>;
  calculator(): Promise<{ ok: boolean; error?: string }>;
  flashlight(on: boolean): Promise<{ ok: boolean; error?: string }>;
  requestIgnoreBatteryOptimization(): Promise<{ ok: boolean }>;
  openAutoStartSettings(): Promise<{ ok: boolean }>;
  openOverlaySettings(): Promise<{ ok: boolean }>;
  openAccessibilitySettings(): Promise<{ ok: boolean }>;
  isAccessibilityEnabled(): Promise<{ value: boolean }>;
  startForegroundService(): Promise<{ ok: boolean; error?: string }>;
  stopForegroundService(): Promise<{ ok: boolean }>;
  setStatusBarStyle(style: string): Promise<{ ok: boolean }>;
  addListener(eventName: 'appInForeground', listener: () => void): Promise<PluginListenerHandle>;
  addListener(eventName: 'appInBackground', listener: () => void): Promise<PluginListenerHandle>;
}

const plugin = registerPlugin<NativeBridgePlugin>('LyraaNative', {
  web: () => import('./web').then((m) => m.webNative),
});

export type MediaAction = 'play' | 'pause' | 'next' | 'previous' | 'toggle';
export type VolumeDirection = 'up' | 'down' | 'mute' | 'unmute';

function fail(error: unknown): { ok: false; error: string } {
  return { ok: false, error: error instanceof Error ? error.message : String(error) };
}

export const NativeTools = {
  get available(): boolean {
    return Capacitor.isNativePlatform();
  },

  async openSettings(pane = 'main'): Promise<{ ok: boolean; error?: string }> {
    if (!this.available) return { ok: true };
    try {
      return await plugin.openSettings(pane);
    } catch (e) {
      return fail(e);
    }
  },

  async call(number: string): Promise<{ ok: boolean; error?: string }> {
    if (!this.available) return { ok: true };
    try {
      return await plugin.call(number);
    } catch (e) {
      return fail(e);
    }
  },

  async sms(number: string, text: string): Promise<{ ok: boolean; error?: string }> {
    if (!this.available) return { ok: true };
    try {
      return await plugin.sms(number, text);
    } catch (e) {
      return fail(e);
    }
  },

  async openCamera(): Promise<{ ok: boolean; error?: string }> {
    if (!this.available) return { ok: true };
    try {
      return await plugin.openCamera();
    } catch (e) {
      return fail(e);
    }
  },

  async openGallery(): Promise<{ ok: boolean; error?: string }> {
    if (!this.available) return { ok: true };
    try {
      return await plugin.openGallery();
    } catch (e) {
      return fail(e);
    }
  },

  async media(action: MediaAction): Promise<{ ok: boolean; error?: string }> {
    if (!this.available) return { ok: true };
    try {
      return await plugin.media(action);
    } catch (e) {
      return fail(e);
    }
  },

  async volume(direction: VolumeDirection, steps = 1): Promise<{ ok: boolean; error?: string }> {
    if (!this.available) return { ok: true };
    try {
      return await plugin.volume(direction, steps);
    } catch (e) {
      return fail(e);
    }
  },

  async alarm(hour: number, minute: number, label: string): Promise<{ ok: boolean; error?: string }> {
    if (!this.available) return { ok: true };
    try {
      return await plugin.alarm(hour, minute, label);
    } catch (e) {
      return fail(e);
    }
  },

  async timer(seconds: number): Promise<{ ok: boolean; error?: string }> {
    if (!this.available) return { ok: true };
    try {
      return await plugin.timer(seconds);
    } catch (e) {
      return fail(e);
    }
  },

  async calculator(): Promise<{ ok: boolean; error?: string }> {
    if (!this.available) return { ok: true };
    try {
      return await plugin.calculator();
    } catch (e) {
      return fail(e);
    }
  },

  async flashlight(on: boolean): Promise<{ ok: boolean; error?: string }> {
    if (!this.available) return { ok: true };
    try {
      return await plugin.flashlight(on);
    } catch (e) {
      return fail(e);
    }
  },

  async requestIgnoreBatteryOptimization(): Promise<boolean> {
    if (!this.available) return true;
    try {
      const r = await plugin.requestIgnoreBatteryOptimization();
      return r.ok;
    } catch {
      return false;
    }
  },

  async openAutoStartSettings(): Promise<void> {
    if (!this.available) return;
    try {
      await plugin.openAutoStartSettings();
    } catch {
      /* best effort */
    }
  },

  async openOverlaySettings(): Promise<void> {
    if (!this.available) return;
    try {
      await plugin.openOverlaySettings();
    } catch {
      /* best effort */
    }
  },

  async openAccessibilitySettings(): Promise<void> {
    if (!this.available) return;
    try {
      await plugin.openAccessibilitySettings();
    } catch {
      /* best effort */
    }
  },

  async isAccessibilityEnabled(): Promise<boolean> {
    if (!this.available) return false;
    try {
      const r = await plugin.isAccessibilityEnabled();
      return r.value;
    } catch {
      return false;
    }
  },

  async startForegroundService(): Promise<{ ok: boolean; error?: string }> {
    if (!this.available) return { ok: true };
    try {
      return await plugin.startForegroundService();
    } catch (e) {
      return fail(e);
    }
  },

  async stopForegroundService(): Promise<void> {
    if (!this.available) return;
    try {
      await plugin.stopForegroundService();
    } catch {
      /* best effort */
    }
  },

  async setStatusBarStyle(style: 'LIGHT' | 'DARK'): Promise<void> {
    if (!this.available) return;
    try {
      await plugin.setStatusBarStyle(style);
    } catch {
      /* best effort */
    }
  },

  onAppInForeground(listener: () => void): Promise<PluginListenerHandle> | null {
    if (!this.available) return null;
    try {
      return plugin.addListener('appInForeground', listener);
    } catch {
      return null;
    }
  },

  onAppInBackground(listener: () => void): Promise<PluginListenerHandle> | null {
    if (!this.available) return null;
    try {
      return plugin.addListener('appInBackground', listener);
    } catch {
      return null;
    }
  },
};
