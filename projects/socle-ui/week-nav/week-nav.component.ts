import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';

@Component({
  selector: 'ui-week-nav',
  imports: [CommonModule],
  templateUrl: './week-nav.component.html',
  styleUrl: './week-nav.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WeekNavComponent {
  readonly label = input.required<string>();
  readonly range = input.required<string>();
  readonly unit = input<'semaine' | 'mois'>('semaine');
  readonly canPrevious = input(true);
  readonly canNext = input(true);
  readonly canReset = input(false);
  readonly previous = output<void>();
  readonly next = output<void>();
  readonly resetWeek = output<void>();
}
