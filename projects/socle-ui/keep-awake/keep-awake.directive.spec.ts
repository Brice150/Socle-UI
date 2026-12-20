import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KeepAwakeDirective } from './keep-awake.directive';

@Component({
  imports: [KeepAwakeDirective],
  template: `<div [uiKeepAwake]="active()"></div>`,
})
class HostComponent {
  readonly active = signal(false);
}

describe('KeepAwakeDirective', () => {
  let handle: { released: boolean; release: ReturnType<typeof vi.fn> };
  let request: ReturnType<typeof vi.fn>;
  let original: unknown;

  const flush = async (): Promise<void> => {
    await Promise.resolve();
    await Promise.resolve();
  };

  beforeEach(() => {
    handle = {
      released: false,
      release: vi.fn(() => {
        handle.released = true;
        return Promise.resolve();
      }),
    };
    request = vi.fn(() => Promise.resolve(handle));
    original = (navigator as unknown as { wakeLock?: unknown }).wakeLock;
    Object.defineProperty(navigator, 'wakeLock', {
      value: { request },
      configurable: true,
    });
    TestBed.configureTestingModule({ imports: [HostComponent] });
  });

  afterEach(() => {
    Object.defineProperty(navigator, 'wakeLock', {
      value: original,
      configurable: true,
    });
  });

  it('garde l ecran allume tant que c est demande', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    expect(request).not.toHaveBeenCalled();

    fixture.componentInstance.active.set(true);
    fixture.detectChanges();
    await flush();
    expect(request).toHaveBeenCalledWith('screen');

    fixture.componentInstance.active.set(false);
    fixture.detectChanges();
    expect(handle.release).toHaveBeenCalled();
  });

  it('reprend le verrou au retour sur l onglet', async () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.active.set(true);
    fixture.detectChanges();
    await flush();

    handle.released = true;
    document.dispatchEvent(new Event('visibilitychange'));
    await flush();

    expect(request).toHaveBeenCalledTimes(2);

    fixture.destroy();
    expect(handle.release).toHaveBeenCalled();
  });

  it('relache un verrou obtenu trop tard', async () => {
    let resolve!: (value: typeof handle) => void;
    request.mockImplementation(() => new Promise((done) => (resolve = done)));
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.active.set(true);
    fixture.detectChanges();

    fixture.componentInstance.active.set(false);
    fixture.detectChanges();
    resolve(handle);
    await flush();

    expect(handle.release).toHaveBeenCalled();
  });

  it('ne fait rien sans api de verrouillage', () => {
    Object.defineProperty(navigator, 'wakeLock', {
      value: undefined,
      configurable: true,
    });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.active.set(true);

    expect(() => fixture.detectChanges()).not.toThrow();
  });
});
