import { afterEach, describe, expect, it, vi } from 'vitest';
import { ScrollLockUtility } from './scroll-lock.util';

describe('ScrollLockUtility', () => {
  afterEach(() => {
    ScrollLockUtility.reset(document);
  });

  it('should lock and unlock the body', () => {
    ScrollLockUtility.lock(document);
    expect(document.body.classList.contains('ui-scroll-locked')).toBe(true);

    ScrollLockUtility.unlock(document);
    expect(document.body.classList.contains('ui-scroll-locked')).toBe(false);
  });

  it('should keep the lock while an overlay remains open', () => {
    ScrollLockUtility.lock(document);
    ScrollLockUtility.lock(document);
    ScrollLockUtility.unlock(document);

    expect(document.body.classList.contains('ui-scroll-locked')).toBe(true);

    ScrollLockUtility.unlock(document);

    expect(document.body.classList.contains('ui-scroll-locked')).toBe(false);
  });

  it('should report whether an overlay is open', () => {
    expect(ScrollLockUtility.isLocked()).toBe(false);

    ScrollLockUtility.lock(document);

    expect(ScrollLockUtility.isLocked()).toBe(true);

    ScrollLockUtility.unlock(document);

    expect(ScrollLockUtility.isLocked()).toBe(false);
  });

  it('should freeze the page where it was and restore it on unlock', () => {
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(420);
    const scrollTo = vi
      .spyOn(window, 'scrollTo')
      .mockImplementation(() => undefined);

    ScrollLockUtility.lock(document);
    ScrollLockUtility.lock(document);

    expect(
      document.documentElement.classList.contains('ui-scroll-locked'),
    ).toBe(true);
    expect(document.body.style.top).toBe('-420px');

    ScrollLockUtility.unlock(document);
    expect(scrollTo).not.toHaveBeenCalled();

    ScrollLockUtility.unlock(document);
    expect(document.body.style.top).toBe('');
    expect(
      document.documentElement.classList.contains('ui-scroll-locked'),
    ).toBe(false);
    expect(scrollTo).toHaveBeenCalledWith(
      expect.objectContaining({ top: 420 }),
    );
    vi.restoreAllMocks();
  });

  it('should ignore an extra unlock', () => {
    ScrollLockUtility.unlock(document);
    ScrollLockUtility.lock(document);

    expect(document.body.classList.contains('ui-scroll-locked')).toBe(true);
  });
});
