import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';
import { FilterChip } from '@brice150/socle-ui/filter-chips';

/**
 * Choix multiples du volet de filtres : aucune case cochée veut dire « tout ».
 */
@Component({
  selector: 'ui-filter-options',
  template: `
    @for (chip of chips(); track chip.value) {
      <button
        type="button"
        class="ui-chip"
        [class.is-active]="values().includes(chip.value)"
        [attr.aria-pressed]="values().includes(chip.value)"
        (click)="toggle(chip.value)"
      >
        @if (chip.icon) {
          <i
            class="bx {{ chip.icon }}"
            [style.color]="
              values().includes(chip.value) ? null : (chip.color ?? null)
            "
            aria-hidden="true"
          ></i>
        } @else if (chip.color) {
          <span class="ui-dot" [style.background-color]="chip.color"></span>
        }
        <span>{{ chip.label }}</span>
        @if (chip.count !== undefined) {
          <span class="ui-chip-count">{{ chip.count }}</span>
        }
      </button>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }

    i {
      font-size: 17px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterOptionsComponent {
  readonly chips = input.required<FilterChip[]>();
  readonly values = model<string[]>([]);

  toggle(value: string): void {
    this.values.update((values) =>
      values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value],
    );
  }
}
