import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

export type ProgressRingTone = 'accent' | 'success' | 'warning' | 'danger';

@Component({
  selector: 'ui-progress-ring',
  imports: [],
  templateUrl: './progress-ring.component.html',
  styleUrl: './progress-ring.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressRingComponent {
  readonly ratio = input.required<number>();
  readonly size = input(84);
  readonly thickness = input(9);
  readonly tone = input<ProgressRingTone>('accent');
  readonly color = input<string>();
  readonly label = input<string>();

  readonly clamped = computed(() =>
    Math.min(Math.max(this.ratio() || 0, 0), 1),
  );

  readonly radius = computed(() => (this.size() - this.thickness()) / 2);
  readonly center = computed(() => this.size() / 2);
  readonly circumference = computed(() => 2 * Math.PI * this.radius());
  readonly offset = computed(() => this.circumference() * (1 - this.clamped()));
  readonly percent = computed(() => Math.round(this.clamped() * 100));

  readonly toneColor = computed(() => {
    const color = this.color();

    if (color) {
      return color;
    }

    switch (this.tone()) {
      case 'success':
        return 'var(--success)';
      case 'warning':
        return 'var(--warning)';
      case 'danger':
        return 'var(--danger)';
      default:
        return 'var(--accent)';
    }
  });
}
