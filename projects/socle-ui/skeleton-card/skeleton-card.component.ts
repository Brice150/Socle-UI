import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { SkeletonComponent } from '@brice150/socle-ui/skeleton';

export type SkeletonCardVariant =
  | 'stat'
  | 'chart'
  | 'list'
  | 'tile'
  | 'media'
  | 'donut'
  | 'calendar'
  | 'text'
  | 'form';

/** Silhouette d'une carte de l'application pendant son chargement. */
@Component({
  selector: 'ui-skeleton-card',
  imports: [SkeletonComponent],
  templateUrl: './skeleton-card.component.html',
  styleUrl: './skeleton-card.component.css',
  host: { 'aria-hidden': 'true' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonCardComponent {
  readonly variant = input<SkeletonCardVariant>('tile');
  readonly rows = input(5);
  readonly height = input(150);

  readonly lines = computed(() =>
    Array.from({ length: this.rows() }, (_, index) => index),
  );

  /** Largeurs variées pour que les lignes ne forment pas un bloc uniforme. */
  readonly widths = ['72%', '58%', '84%', '64%', '46%', '78%', '52%', '68%'];

  readonly days = Array.from({ length: 35 }, (_, index) => index);
}
