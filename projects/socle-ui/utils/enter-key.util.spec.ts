import { describe, expect, it } from 'vitest';
import { EnterKeyUtility } from './enter-key.util';

const enter = (init: KeyboardEventInit = {}): KeyboardEvent =>
  new KeyboardEvent('keydown', { key: 'Enter', cancelable: true, ...init });

describe('EnterKeyUtility', () => {
  it('should submit on a plain Enter', () => {
    expect(EnterKeyUtility.action(enter())).toBe('submit');
  });

  it.each(['ctrlKey', 'altKey', 'metaKey'])(
    'should insert a newline on %s + Enter',
    (modifier) => {
      expect(EnterKeyUtility.action(enter({ [modifier]: true }))).toBe(
        'newline',
      );
    },
  );

  it('should keep the native behaviour on Shift + Enter', () => {
    expect(EnterKeyUtility.action(enter({ shiftKey: true }))).toBe('native');
  });

  it('should keep the native behaviour during IME composition', () => {
    expect(EnterKeyUtility.action(enter({ isComposing: true }))).toBe('native');
  });

  it('should ignore other keys', () => {
    expect(
      EnterKeyUtility.action(new KeyboardEvent('keydown', { key: 'a' })),
    ).toBe('native');
  });

  it('should insert a newline at the caret on Ctrl + Enter', () => {
    const textarea = document.createElement('textarea');
    textarea.value = 'avantaprès';
    textarea.setSelectionRange(5, 5);
    const event = enter({ ctrlKey: true });
    Object.defineProperty(event, 'target', { value: textarea });

    expect(EnterKeyUtility.handle(event)).toBe('newline');
    expect(event.defaultPrevented).toBe(true);
    expect(textarea.value).toBe('avant\naprès');
    expect(textarea.selectionStart).toBe(6);
  });

  it('should prevent the native newline when submitting', () => {
    const event = enter();

    expect(EnterKeyUtility.handle(event)).toBe('submit');
    expect(event.defaultPrevented).toBe(true);
  });

  it('should leave Shift + Enter untouched', () => {
    const event = enter({ shiftKey: true });

    expect(EnterKeyUtility.handle(event)).toBe('native');
    expect(event.defaultPrevented).toBe(false);
  });
});
