import { describe, expect, it } from 'vitest';
import { EMPTY_STATE, NS, commandMessage, parseCommand, parseState, stateMessage } from '../src/protocol';

describe('parseCommand', () => {
  it('accepts every valid command', () => {
    const commands = [
      { type: 'hello' },
      { type: 'toggle' },
      { type: 'next' },
      { type: 'prev' },
      { type: 'captions' },
      { type: 'miniplayer' },
      { type: 'fullscreen' },
      { type: 'seek', time: 12.5 },
      { type: 'volume', value: 40 },
      { type: 'mute', muted: true },
      { type: 'rate', value: 1.5 },
    ] as const;
    for (const command of commands) {
      expect(parseCommand(commandMessage(command))).toEqual(command);
    }
  });

  it('rejects unknown types, wrong namespaces and wrong directions', () => {
    expect(parseCommand({ ns: NS, to: 'main', command: { type: 'eval', code: 'x' } })).toBeNull();
    expect(parseCommand({ ns: 'other', to: 'main', command: { type: 'toggle' } })).toBeNull();
    expect(parseCommand({ ns: NS, to: 'isolated', command: { type: 'toggle' } })).toBeNull();
    expect(parseCommand('toggle')).toBeNull();
  });

  it('rejects out-of-range values', () => {
    expect(parseCommand(commandMessage({ type: 'volume', value: 101 }))).toBeNull();
    expect(parseCommand(commandMessage({ type: 'seek', time: -1 }))).toBeNull();
    expect(parseCommand(commandMessage({ type: 'seek', time: Number.NaN }))).toBeNull();
    expect(parseCommand(commandMessage({ type: 'rate', value: 3 }))).toBeNull();
  });

  it('drops extra fields', () => {
    const parsed = parseCommand({ ns: NS, to: 'main', command: { type: 'toggle', extra: 'x' } });
    expect(parsed).toEqual({ type: 'toggle' });
  });

  it('rounds volume to a whole number', () => {
    expect(parseCommand(commandMessage({ type: 'volume', value: 33.6 }))).toEqual({ type: 'volume', value: 34 });
  });
});

describe('parseState', () => {
  const valid = { ...EMPTY_STATE, presence: 'ok', videoId: 'dQw4w9WgXcQ', title: 'A', author: 'B' } as const;

  it('accepts a valid state', () => {
    expect(parseState(stateMessage(valid))).toEqual(valid);
  });

  it('rejects a bad video id', () => {
    expect(parseState(stateMessage({ ...valid, videoId: '<script>' }))).toBeNull();
  });

  it('rejects non-finite numbers and wrong types', () => {
    expect(parseState(stateMessage({ ...valid, time: Number.POSITIVE_INFINITY }))).toBeNull();
    expect(parseState(stateMessage({ ...valid, muted: 'no' as never }))).toBeNull();
    expect(parseState(stateMessage({ ...valid, status: 'flying' as never }))).toBeNull();
    expect(parseState(stateMessage({ ...valid, miniplayerAvailable: 'yes' as never }))).toBeNull();
  });

  it('caps very long text', () => {
    const parsed = parseState(stateMessage({ ...valid, title: 'x'.repeat(1000) }));
    expect(parsed?.title.length).toBe(300);
  });
});
