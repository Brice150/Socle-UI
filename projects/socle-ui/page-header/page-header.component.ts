import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { StringUtility } from '@brice150/socle-ui/utils';

const TITLE_MAX = 100;

@Component({
  selector: 'ui-page-header',
  imports: [],
  templateUrl: './page-header.component.html',
  styleUrl: './page-header.component.css',
  host: { '[attr.title]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>();

  readonly display = computed(() =>
    StringUtility.truncate(this.title(), TITLE_MAX),
  );
  readonly tooltip = computed(() =>
    this.display() !== (this.title() ?? '').trim() ? this.title() : null,
  );
}
