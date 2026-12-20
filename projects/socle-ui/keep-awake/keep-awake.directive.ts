import { DOCUMENT } from '@angular/common';
import { DestroyRef, Directive, effect, inject, input } from '@angular/core';

interface WakeLockHandle {
  released: boolean;
  release(): Promise<void>;
}

interface WakeLockNavigator {
  wakeLock?: { request(type: 'screen'): Promise<WakeLockHandle> };
}

@Directive({ selector: '[uiKeepAwake]' })
export class KeepAwakeDirective {
  readonly uiKeepAwake = input(false);

  private readonly document = inject(DOCUMENT);
  private handle: WakeLockHandle | null = null;
  private wanted = false;

  private readonly onVisibility = (): void => {
    if (this.document.visibilityState === 'visible') {
      this.acquire();
    }
  };

  constructor() {
    effect(() => {
      this.wanted = this.uiKeepAwake();

      if (this.wanted) {
        this.acquire();
      } else {
        this.release();
      }
    });

    this.document.addEventListener('visibilitychange', this.onVisibility);
    inject(DestroyRef).onDestroy(() => {
      this.wanted = false;
      this.document.removeEventListener('visibilitychange', this.onVisibility);
      this.release();
    });
  }

  private acquire(): void {
    const wakeLock = (
      this.document.defaultView?.navigator as WakeLockNavigator | undefined
    )?.wakeLock;

    if (!this.wanted || !wakeLock || (this.handle && !this.handle.released)) {
      return;
    }

    wakeLock
      .request('screen')
      .then((handle) => {
        if (this.wanted) {
          this.handle = handle;
        } else {
          handle.release().catch(() => undefined);
        }
      })
      .catch(() => undefined);
  }

  private release(): void {
    this.handle?.release().catch(() => undefined);
    this.handle = null;
  }
}
