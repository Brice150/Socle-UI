import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';

export interface FilterChip {
  value: string;
  label: string;
  count?: number;
  color?: string;
  icon?: string;
}

@Component({
  selector: 'ui-filter-chips',
  imports: [],
  templateUrl: './filter-chips.component.html',
  styleUrl: './filter-chips.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterChipsComponent {
  readonly chips = input.required<FilterChip[]>();
  readonly value = model<string>('');
  /** Sur mobile, une seule ligne qui défile au lieu de passer à la ligne. */
  readonly scroll = input(false);
  readonly disabled = input(false);

  select(chip: FilterChip): void {
    this.value.set(chip.value);
  }
}
