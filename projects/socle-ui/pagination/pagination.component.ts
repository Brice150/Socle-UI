import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
import { PageState } from '@brice150/socle-ui/utils';

/**
 * Pagination, au choix avec un `PageState` (`state`), qui découpe aussi la
 * liste, ou avec `[(page)]` (à partir de 1) et `total`, le nombre de pages.
 */
@Component({
  selector: 'ui-pagination',
  imports: [],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationComponent {
  readonly state = input<PageState<unknown>>();
  readonly page = model(1);
  readonly total = input(1);

  readonly count = computed(() => this.state()?.count() ?? this.total());
  /** Page affichée, à partir de 1 et dans les bornes. */
  readonly current = computed(() => {
    const state = this.state();
    return state
      ? state.index() + 1
      : Math.min(Math.max(this.page(), 1), this.count());
  });

  go(page: number): void {
    const state = this.state();
    if (state) {
      state.go(page - 1);
    } else {
      this.page.set(page);
    }
  }
}
