import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IconBadgeComponent } from '@brice150/socle-ui/icon-badge';

@Component({
  selector: 'ui-kanban-column',
  imports: [IconBadgeComponent],
  templateUrl: './kanban-column.component.html',
  styleUrl: './kanban-column.component.css',
  host: { '[attr.title]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KanbanColumnComponent {
  readonly title = input.required<string>();
  readonly icon = input<string>();
  readonly color = input<string>();
  readonly count = input(0);
}
