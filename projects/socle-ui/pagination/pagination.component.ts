import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PageState } from '@brice150/socle-ui/utils';

@Component({
  selector: 'ui-pagination',
  imports: [],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationComponent {
  readonly state = input.required<PageState<unknown>>();
}
