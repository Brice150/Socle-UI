import { A11yModule } from '@angular/cdk/a11y';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { SheetSwipeDirective } from '@brice150/socle-ui/sheet-swipe';
import { LayerUtility, ScrollLockUtility } from '@brice150/socle-ui/utils';

/** `small` 420 px, `medium` 600 px, `large` 960 px, `full` tout l'écran. */
export type ModalSize = 'small' | 'medium' | 'large' | 'full';

let nextTitleId = 0;

@Component({
  selector: 'ui-modal',
  imports: [A11yModule, SheetSwipeDirective],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css',
  host: { '[attr.title]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalComponent {
  /** Nom accessible du dialogue (RGAA 7.1) : son titre visible. */
  readonly titleId = `ui-modal-title-${nextTitleId++}`;
  readonly open = model(false);
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  readonly size = input<ModalSize>('small');
  /** Largeur libre (« 720px », « 50rem »), prioritaire sur `size`, jamais
   * plus large que l'écran. */
  readonly width = input<string | null>(null);
  readonly landscape = input(false);
  /** Petite fenêtre (confirmation, code) : centrée aussi sur téléphone, sans
   * glissement pour la fermer. */
  readonly compact = input(false);
  /** Place le focus sur le premier champ à l'ouverture (saisie immédiate
   * attendue : code PIN, mot de passe). Par défaut, aucun champ n'est
   * sélectionné pour ne pas ouvrir le clavier ni surligner un champ. */
  readonly autoFocus = input(false);
  readonly closed = output<void>();

  readonly layer = signal(LayerUtility.next());

  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private locked = false;
  private fullscreen = false;

  constructor() {
    effect(() => {
      const open = this.open();

      if (!this.isBrowser || open === this.locked) {
        return;
      }

      this.locked = open;

      if (open) {
        this.layer.set(LayerUtility.next());
        ScrollLockUtility.lock(this.document);
        if (untracked(this.landscape)) {
          this.enterLandscape();
        }
      } else {
        ScrollLockUtility.unlock(this.document);
        this.exitLandscape();
      }
    });

    inject(DestroyRef).onDestroy(() => {
      if (this.locked) {
        this.locked = false;
        ScrollLockUtility.unlock(this.document);
      }
      this.exitLandscape();
    });
  }

  close(): void {
    this.open.set(false);
    this.closed.emit();
  }

  private enterLandscape(): void {
    const root = this.document.documentElement;
    const view = this.document.defaultView;

    if (
      !root.requestFullscreen ||
      this.document.fullscreenElement ||
      !view?.matchMedia('(max-width: 700px) and (orientation: portrait)')
        .matches
    ) {
      return;
    }

    root
      .requestFullscreen()
      .then(() => {
        this.fullscreen = true;
        if (!this.open()) {
          this.exitLandscape();
          return;
        }
        this.orientation()
          ?.lock?.('landscape')
          .catch(() => undefined);
      })
      .catch(() => undefined);
  }

  private exitLandscape(): void {
    if (!this.fullscreen) {
      return;
    }

    this.fullscreen = false;
    this.orientation()?.unlock?.();
    if (this.document.fullscreenElement) {
      this.document.exitFullscreen().catch(() => undefined);
    }
  }

  private orientation():
    | (ScreenOrientation & {
        lock?: (orientation: OrientationLockType) => Promise<void>;
        unlock?: () => void;
      })
    | undefined {
    return this.document.defaultView?.screen.orientation;
  }
}
