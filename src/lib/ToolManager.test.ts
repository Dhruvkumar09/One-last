import { Type } from '@google/genai';
import { describe, expect, it, vi } from 'vitest';
import { ToolManager, num, objectSchema, str, stringProp } from './ToolManager';

function manager(onActivity?: (text: string, ok: boolean) => void) {
  return new ToolManager(onActivity).register({
    name: 'ping',
    description: 'Ping back.',
    parameters: objectSchema({ value: stringProp('anything') }),
    summary: (a) => `ping ${str(a, 'value')}`,
    run: async (args) => ({ ok: true, echoed: args.value }),
  });
}

describe('ToolManager', () => {
  it('exposes declarations in the Live API shape', () => {
    const declarations = manager().declarations();
    expect(declarations).toHaveLength(1);
    expect(declarations[0].name).toBe('ping');
    expect(declarations[0].parameters?.type).toBe(Type.OBJECT);
  });

  it('omits parameters for tools that take none', () => {
    const tools = new ToolManager().register({
      name: 'flash',
      description: 'Toggle.',
      summary: () => 'flash',
      run: async () => ({ ok: true }),
    });
    expect(tools.declarations()[0]).not.toHaveProperty('parameters');
  });

  it('dispatches to the handler and reports activity', async () => {
    const onActivity = vi.fn();
    const result = await manager(onActivity).dispatch('ping', { value: 'hi' });
    expect(result).toEqual({ ok: true, echoed: 'hi' });
    expect(onActivity).toHaveBeenCalledWith('ping hi', true);
  });

  it('returns an error result for unknown tools instead of throwing', async () => {
    const result = await manager().dispatch('nope');
    expect(result.ok).toBe(false);
    expect(String(result.error)).toContain('nope');
  });

  it('converts a thrown handler into an error result', async () => {
    const onActivity = vi.fn();
    const tools = new ToolManager(onActivity).register({
      name: 'boom',
      description: 'Fails.',
      summary: () => 'boom',
      run: async () => {
        throw new Error('device busy');
      },
    });
    const result = await tools.dispatch('boom');
    expect(result).toEqual({ ok: false, error: 'device busy' });
    expect(onActivity).toHaveBeenCalledWith('boom failed: device busy', false);
  });

  it('marks ok:false results as failed activity', async () => {
    const onActivity = vi.fn();
    const tools = new ToolManager(onActivity).register({
      name: 'bad',
      description: 'Rejects.',
      summary: () => 'bad',
      run: async () => ({ ok: false, error: 'nope' }),
    });
    await tools.dispatch('bad');
    expect(onActivity).toHaveBeenCalledWith('bad', false);
  });
});

describe('arg coercion', () => {
  it('reads strings with a fallback', () => {
    expect(str({ a: 'x' }, 'a')).toBe('x');
    expect(str({ a: 5 }, 'a', 'fallback')).toBe('fallback');
    expect(str({}, 'missing')).toBe('');
  });

  it('reads numbers, including numeric strings the model sends', () => {
    expect(num({ n: 7 }, 'n', 0)).toBe(7);
    expect(num({ n: '12' }, 'n', 0)).toBe(12);
    expect(num({ n: 'abc' }, 'n', 3)).toBe(3);
    expect(num({}, 'n', 42)).toBe(42);
    expect(num({ n: Number.NaN }, 'n', 1)).toBe(1);
  });
});
