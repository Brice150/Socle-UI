import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Lien d'évitement (RGAA 12.7) : premier élément focusable de la page,
 * visible seulement au focus clavier. Il place le focus sur la cible (qui
 * reçoit `tabindex="-1"` si besoin) sans changer l'URL du routeur.
 */
@Component({
  selector: 'ui-skip-link',
  template: `<a class="skip" [href]="'#' + target()" (click)="skip($event)">{{
    label()
  }}</a>`,
  styleUrl: './skip-link.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkipLinkComponent {
  /** Identifiant de l'élément de contenu principal. */
  readonly target = input('main');
  readonly label = input('Aller au contenu');

  skip(event: Event): void {
    const target = document.getElementById(this.target());
    if (!target) {
      return;
    }
    event.preventDefault();
    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus();
    target.scrollIntoView?.({ block: 'start' });
  }
}
