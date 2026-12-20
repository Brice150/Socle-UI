import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';

/**
 * Copie un texte dans le presse-papiers (lien de parrainage, code, IBAN) et
 * confirme « Copié » à l'écran et aux lecteurs d'écran (`aria-live`).
 */
@Component({
  selector: 'ui-copy-button',
  templateUrl: './copy-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CopyButtonComponent {
  readonly value = input.required<string>();
  readonly label = input('Copier');
  /** Bouton icône seule ; `label` devient son nom accessible. */
  readonly iconOnly = input(false);
  readonly copiedLabel = input('Copié');
  readonly buttonClass = input('ui-btn ui-btn-sm');
  readonly disabled = input(false);
  readonly copied = output<string>();

  readonly done = signal(false);
  readonly failed = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  async copy(): Promise<void> {
    clearTimeout(this.timer);
    try {
      await navigator.clipboard.writeText(this.value());
      this.failed.set(false);
      this.done.set(true);
      this.copied.emit(this.value());
    } catch {
      this.done.set(false);
      this.failed.set(true);
    }
    this.timer = setTimeout(() => {
      this.done.set(false);
      this.failed.set(false);
    }, 2000);
  }
}
