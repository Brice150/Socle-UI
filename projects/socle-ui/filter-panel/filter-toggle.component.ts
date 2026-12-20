import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';

/** Interrupteur du volet de filtres : « Seulement … ». */
@Component({
  selector: 'ui-filter-toggle',
  template: `
    <label class="toggle">
      <input
        class="ui-switch"
        type="checkbox"
        [checked]="checked()"
        (change)="checked.set(!checked())"
      />
      <span>{{ label() }}</span>
    </label>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }

    .toggle {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      color: var(--text);
      cursor: pointer;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterToggleComponent {
  readonly label = input.required<string>();
  readonly checked = model(false);
}
