import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';

let nextAccordionId = 0;

@Component({
  selector: 'ui-accordion',
  imports: [],
  templateUrl: './accordion.component.html',
  styleUrl: './accordion.component.css',
  host: { '[attr.title]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccordionComponent {
  readonly title = input.required<string>();
  readonly count = input<number>();
  readonly countTone = input<'neutral' | 'danger'>('neutral');
  readonly icon = input<string>();
  readonly iconColor = input<string>();
  readonly open = model(false);

  readonly panelId = `ui-accordion-panel-${nextAccordionId++}`;

  toggle(): void {
    this.open.update((open) => !open);
  }
}
