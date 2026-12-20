import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  InjectionToken,
  input,
} from '@angular/core';

/**
 * Sections d'un volet de filtres : chaque puce de filtre actif retrouve ainsi
 * la section qui la modifie, pour l'ouvrir seule dans un mini-menu.
 */
export interface FilterSectionRegistry {
  register(section: FilterSectionComponent): void;
  unregister(section: FilterSectionComponent): void;
}

export const FILTER_SECTIONS = new InjectionToken<FilterSectionRegistry>(
  'FILTER_SECTIONS',
);

/** Un groupe de choix dans le volet de filtres. */
@Component({
  selector: 'ui-filter-section',
  template: `
    <fieldset class="filter-section">
      <legend class="ui-label">{{ label() }}</legend>
      @if (hint()) {
        <span class="ui-meta">{{ hint() }}</span>
      }
      <div class="filter-section-body">
        <ng-content />
      </div>
    </fieldset>
  `,
  styles: `
    :host {
      display: block;
    }

    .filter-section {
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      margin: 0;
      padding: 0;
      border: none;
      min-width: 0;
    }

    .filter-section legend {
      padding: 0;
      margin-bottom: var(--space-2);
    }

    .filter-section-body {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FilterSectionComponent {
  readonly label = input.required<string>();
  readonly hint = input<string>();
  /** Clés du filtre modifiées par cette section. */
  readonly keys = input<string[]>([]);
  /** Section de l'espace de la page. */
  readonly space = input(false);

  readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    const registry = inject(FILTER_SECTIONS, { optional: true });

    if (registry) {
      registry.register(this);
      inject(DestroyRef).onDestroy(() => registry.unregister(this));
    }
  }
}
