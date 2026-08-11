import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, mergeSettings } from './SettingsManager';
import { buildSystemInstruction } from './persona';
import { PHASE_LABELS, isLive, useLyraa } from './StateManager';

describe('mergeSettings', () => {
  it('falls back to defaults for junk input', () => {
    expect(mergeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(mergeSettings('nope')).toEqual(DEFAULT_SETTINGS);
  });

  it('keeps known keys and drops unknown ones', () => {
    const merged = mergeSettings({ voiceName: 'Kore', bogus: true });
    expect(merged.voiceName).toBe('Kore');
    expect(merged).not.toHaveProperty('bogus');
  });

  it('ignores values of the wrong type', () => {
    const merged = mergeSettings({ humor: 'loads', warmth: 10 });
    expect(merged.humor).toBe(DEFAULT_SETTINGS.humor);
    expect(merged.warmth).toBe(10);
  });
});

describe('buildSystemInstruction', () => {
  it('describes the persona and tool policy', () => {
    const prompt = buildSystemInstruction(DEFAULT_SETTINGS);
    expect(prompt).toContain('Lyraa');
    expect(prompt).toContain('Only use a tool when the person actually asked');
    expect(prompt).toContain('stop immediately and listen');
  });

  it('reflects the humour and greeting settings', () => {
    const dry = buildSystemInstruction({ ...DEFAULT_SETTINGS, humor: 0, greetingStyle: 'none' });
    const silly = buildSystemInstruction({ ...DEFAULT_SETTINGS, humor: 100, greetingStyle: 'playful' });
    expect(dry).toContain('humour reads barely');
    expect(dry).toContain('Do not greet');
    expect(silly).toContain('humour reads intensely');
    expect(silly).toContain('playful');
  });

  it('reflects the personality preset', () => {
    expect(buildSystemInstruction({ ...DEFAULT_SETTINGS, personality: 'calm' })).toContain('calm and grounding');
  });
});

describe('phase state', () => {
  it('treats only connected phases as live', () => {
    expect(isLive('listening')).toBe(true);
    expect(isLive('speaking')).toBe(true);
    expect(isLive('idle')).toBe(true);
    expect(isLive('connecting')).toBe(false);
    expect(isLive('disconnected')).toBe(false);
  });

  it('labels every phase', () => {
    for (const phase of Object.keys(PHASE_LABELS)) {
      expect(PHASE_LABELS[phase as keyof typeof PHASE_LABELS].length).toBeGreaterThan(0);
    }
  });

  it('stamps the session start when going live and clears it on disconnect', () => {
    const { setPhase } = useLyraa.getState();
    setPhase('idle');
    const started = useLyraa.getState().sessionStartedAt;
    expect(started).not.toBeNull();

    setPhase('speaking');
    expect(useLyraa.getState().sessionStartedAt).toBe(started);

    setPhase('disconnected');
    expect(useLyraa.getState().sessionStartedAt).toBeNull();
  });

  it('clears levels and errors appropriately', () => {
    const state = useLyraa.getState();
    state.setLevels(0.5, 0.5);
    state.setError('boom');
    state.setPhase('connecting');
    expect(useLyraa.getState().error).toBeNull();

    state.setLevels(0.5, 0.5);
    state.setPhase('disconnected');
    expect(useLyraa.getState().inputLevel).toBe(0);
    expect(useLyraa.getState().outputLevel).toBe(0);
  });

  it('caps the activity feed', () => {
    const { pushActivity, clearActivity } = useLyraa.getState();
    clearActivity();
    for (let i = 0; i < 60; i++) pushActivity('system', `entry ${i}`);
    const activity = useLyraa.getState().activity;
    expect(activity.length).toBe(40);
    expect(activity[0].text).toBe('entry 59');
  });
});
