import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Indicateur de chargement annoncé (`role="status"`) : le libellé est lu
 * par les lecteurs d'écran, et affiché à côté si `showLabel` est vrai.
 */
@Component({
  selector: 'ui-spinner',
  template: `<span
      class="ui-spinner"
      [class.ui-spinner-sm]="size() === 'sm'"
      [class.ui-spinner-lg]="size() === 'lg'"
      aria-hidden="true"
    ></span>
    <span [class.visually-hidden]="!showLabel()" class="text">{{
      label()
    }}</span>`,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      color: var(--text-muted);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'status' },
})
export class SpinnerComponent {
  readonly label = input('Chargement en cours');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly showLabel = input(false);
}
