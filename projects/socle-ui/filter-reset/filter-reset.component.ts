import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
} from '@angular/core';

/**
 * Bouton « Réinitialiser » des barres de filtres : il n'apparaît que lorsqu'au
 * moins un filtre s'écarte de sa valeur par défaut, et montre combien.
 */
@Component({
  selector: 'ui-filter-reset',
  imports: [],
  templateUrl: './filter-reset.component.html',
  styleUrl: './filter-reset.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterResetComponent {
  /** Nombre de filtres actifs. */
  readonly count = input(0);
  readonly cleared = output<void>();

  readonly label = computed(() => {
    const count = this.count();

    return count > 1
      ? `Réinitialiser ${count} filtres actifs`
      : 'Réinitialiser 1 filtre actif';
  });
}
