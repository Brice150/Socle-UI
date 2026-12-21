import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CountUpDirective } from '@brice150/socle-ui/count-up';

export type StatCardTone = 'accent' | 'success' | 'warning' | 'danger';

@Component({
  selector: 'ui-stat-card',
  imports: [CountUpDirective, NgTemplateOutlet, RouterLink],
  templateUrl: './stat-card.component.html',
  styleUrl: './stat-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly link = input<string>();
  readonly queryParams = input<Record<string, string>>();
  readonly unit = input<string>();
  readonly hint = input<string>();
  readonly icon = input<string>();
  readonly iconColor = input<string>();
  readonly ratio = input<number>();
  readonly tone = input<StatCardTone>('accent');
  /** Valeur en cours de chargement : un squelette la remplace. */
  readonly loading = input(false);

  readonly iconTint = computed(() => {
    const color = this.iconColor();

    return color ? `color-mix(in oklab, ${color} 14%, transparent)` : undefined;
  });

  readonly percent = computed(() => {
    const ratio = this.ratio();

    if (ratio === undefined || Number.isNaN(ratio)) {
      return undefined;
    }

    return Math.round(Math.min(Math.max(ratio, 0), 1) * 100);
  });

  readonly toneColor = computed(() => {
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
