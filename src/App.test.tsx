// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import App from './App';
import { StorageManager } from './lib/StorageManager';

vi.mock('./lib/VoiceEngine', () => ({
  voiceEngine: { start: vi.fn(), stop: vi.fn(), setMicEnabled: vi.fn() },
}));

let root: Root | null = null;

beforeEach(() => {
  vi.restoreAllMocks();
});

afterEach(() => {
  act(() => root?.unmount());
  root = null;
});

async function mount() {
  const host = document.createElement('div');
  document.body.appendChild(host);
  await act(async () => {
    root = createRoot(host);
    root.render(<App />);
  });
  return host;
}

it('shows onboarding on a fresh install', async () => {
  vi.spyOn(StorageManager, 'getOnboarded').mockResolvedValue(false);
  const host = await mount();
  expect(host.textContent).toContain("Hi, I'm Lyraa");
  expect(host.textContent).toContain('Get started');
});

it('reaches the home screen once onboarding is done', async () => {
  vi.spyOn(StorageManager, 'getOnboarded').mockResolvedValue(true);
  const host = await mount();
  expect(host.textContent).toContain('Settings');
  expect(host.textContent).toContain('Start talking');
});

it('prompts for an API key when none is stored', async () => {
  vi.spyOn(StorageManager, 'getOnboarded').mockResolvedValue(true);
  vi.spyOn(StorageManager, 'getApiKey').mockResolvedValue(null);
  const host = await mount();
  expect(host.textContent).toContain('Add your Google AI Studio key in Settings to start.');
});
