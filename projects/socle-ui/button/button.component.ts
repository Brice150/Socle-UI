import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
} from '@angular/core';

export type ButtonVariant =
  'secondary' | 'primary' | 'danger' | 'ghost' | 'ghost-danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

/**
 * Bouton ou lien stylé, posé sur l'élément natif pour garder son rôle, son
 * focus et l'envoi de formulaire : `<button uiButton variant="primary">`.
 *
 * - `loading` affiche une roue, annonce `aria-busy` et bloque les clics sans
 *   retirer le bouton du parcours clavier.
 * - `icon` seul (sans texte) demande un `aria-label`.
 */
@Component({
  // Posé sur l'élément natif pour garder son rôle et l'envoi de formulaire.
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: 'button[uiButton], a[uiButton]',
  templateUrl: './button.component.html',
  styleUrl: './button.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'ui-btn',
    '[class.ui-btn-primary]': "variant() === 'primary'",
    '[class.ui-btn-danger]': "variant() === 'danger'",
    '[class.ui-btn-ghost]': "variant() === 'ghost'",
    '[class.ui-btn-ghost-danger]': "variant() === 'ghost-danger'",
    '[class.ui-btn-sm]': "size() === 'sm'",
    '[class.ui-btn-lg]': "size() === 'lg'",
    '[class.ui-btn-icon]': 'iconOnly()',
    '[class.is-block]': 'block()',
    '[class.is-loading]': 'loading()',
    '[attr.aria-busy]': 'loading() || null',
    '[attr.aria-disabled]': 'loading() || null',
  },
})
export class ButtonComponent {
  readonly variant = input<ButtonVariant>('secondary');
  readonly size = input<ButtonSize>('md');
  /** Icône Boxicons (« bx-plus ») avant le texte. */
  readonly icon = input<string>();
  /** Bouton carré sans texte visible (nommez-le avec `aria-label`). */
  readonly iconOnly = input(false);
  readonly loading = input(false);
  /** Prend toute la largeur disponible. */
  readonly block = input(false);

  readonly showIcon = computed(() => !!this.icon() && !this.loading());

  constructor() {
    // Écoute en capture : passe avant les (click) posés par la page.
    const element: HTMLElement = inject(ElementRef).nativeElement;
    const guard = (event: Event) => this.guard(event);
    element.addEventListener('click', guard, { capture: true });
    inject(DestroyRef).onDestroy(() =>
      element.removeEventListener('click', guard, { capture: true }),
    );
  }

  guard(event: Event): void {
    if (this.loading()) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }
}
