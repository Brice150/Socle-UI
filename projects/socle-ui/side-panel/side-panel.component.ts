import { A11yModule } from '@angular/cdk/a11y';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  afterNextRender,
  HostListener,
  Injector,
  PLATFORM_ID,
  contentChildren,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  untracked,
} from '@angular/core';
import { ControlContainer, NgControl } from '@angular/forms';
import { FormField } from '@angular/forms/signals';
import { take } from 'rxjs';
import { UI_CONFIRM } from '@brice150/socle-ui';
import {
  trackUnsavedChanges,
  LayerUtility,
  ScrollLockUtility,
} from '@brice150/socle-ui/utils';
import { SheetSwipeDirective } from '@brice150/socle-ui/sheet-swipe';

/** `small` 360 px, `medium` 420 px, `large` 640 px, `full` tout l'écran. */
export type SidePanelSize = 'small' | 'medium' | 'large' | 'full';

let nextTitleId = 0;

@Component({
  selector: 'ui-side-panel',
  imports: [A11yModule, SheetSwipeDirective],
  templateUrl: './side-panel.component.html',
  styleUrl: './side-panel.component.css',
  host: { '[attr.title]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidePanelComponent {
  /** Nom accessible du dialogue (RGAA 7.1) : son titre visible. */
  readonly titleId = `ui-side-panel-title-${nextTitleId++}`;
  readonly open = model(false);
  readonly title = input.required<string>();
  /** Largeur du panneau ; sur mobile, il occupe toujours tout l'écran. */
  readonly size = input<SidePanelSize>('medium');
  /** Largeur libre (« 520px »), prioritaire sur `size`. */
  readonly width = input<string | null>(null);
  /** Côté d'où le panneau s'ouvre. */
  readonly side = input<'right' | 'left'>('right');
  readonly subtitle = input<string>();
  readonly eyebrow = input('Détail');
  /** Place le focus sur le premier champ à l'ouverture (saisie immédiate
   * attendue : code PIN, mot de passe). Par défaut, aucun champ n'est
   * sélectionné pour ne pas ouvrir le clavier ni surligner un champ. */
  readonly autoFocus = input(false);
  /** Force la question « fermer sans enregistrer ? » (true) ou la coupe
   * (false). Par défaut, elle est posée dès qu'un champ du formulaire
   * projeté a été modifié. */
  readonly unsavedChanges = input<boolean | undefined>(undefined);
  readonly closed = output<void>();

  readonly layer = signal(LayerUtility.next());

  private readonly controls = contentChildren(NgControl, {
    descendants: true,
  });
  private readonly forms = contentChildren(ControlContainer, {
    descendants: true,
  });
  private readonly signalFields = contentChildren(FormField, {
    descendants: true,
  });
  private readonly injector = inject(Injector);
  private readonly confirm = inject(UI_CONFIRM);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private locked = false;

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
        // Repart d'un formulaire « intact » à chaque ouverture, même si le
        // parent n'a pas réinitialisé son état depuis le dernier enregistrement.
        untracked(() => this.markPristine());
      } else {
        ScrollLockUtility.unlock(this.document);
      }
    });

    const destroyRef = inject(DestroyRef);

    if (this.isBrowser) {
      destroyRef.onDestroy(
        trackUnsavedChanges({
          dirty: () => this.open() && this.hasUnsavedChanges(),
          discard: () => this.close(),
        }),
      );
    }

    destroyRef.onDestroy(() => {
      if (this.locked) {
        this.locked = false;
        ScrollLockUtility.unlock(this.document);
      }
    });
  }

  @HostListener('window:beforeunload', ['$event'])
  onBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.open() && this.hasUnsavedChanges()) {
      event.preventDefault();
    }
  }

  close(): void {
    this.open.set(false);
    this.closed.emit();
  }

  /** Fermeture demandée par l'utilisateur (fond, Échap, glisser, croix) :
   * une saisie en cours n'est pas perdue sans confirmation. */
  requestClose(): void {
    if (!this.hasUnsavedChanges()) {
      this.close();
      return;
    }

    this.confirm(
      'fermer sans enregistrer',
      'Les modifications en cours seront perdues.',
    )
      .pipe(take(1))
      .subscribe((confirmed) => {
        if (confirmed) {
          this.close();
        }
      });
  }

  private markPristine(): void {
    // Signal Forms expose un `NgControl` de compatibilité, sans
    // `markAsPristine` : l'état se remet à zéro par le champ lui-même.
    for (const control of [...this.controls(), ...this.forms()]) {
      control.control?.markAsPristine?.();
    }
    // Après le rendu : à la première ouverture, un `[formField]` projeté n'a
    // pas encore reçu son champ.
    afterNextRender(
      () => this.signalFields().forEach((field) => field.state().reset()),
      { injector: this.injector },
    );
  }

  private hasUnsavedChanges(): boolean {
    const forced = this.unsavedChanges();

    if (forced !== undefined) {
      return forced;
    }

    return [...this.controls(), ...this.forms()].some(
      (control) => !!control.dirty,
    );
  }
}
