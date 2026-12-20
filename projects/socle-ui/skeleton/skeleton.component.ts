import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

/** Bloc de chargement unitaire, l'équivalent de `<Skeleton />` de shadcn/ui. */
@Component({
  selector: 'ui-skeleton',
  template: '',
  styles: ':host { display: block; }',
  host: {
    class: 'ui-skeleton',
    'aria-hidden': 'true',
    '[style.width]': 'width()',
    '[style.height]': 'height()',
    '[style.border-radius]': 'radius()',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkeletonComponent {
  readonly width = input('100%');
  readonly height = input('14px');
  readonly shape = input<'line' | 'block' | 'circle' | 'pill'>('line');

  readonly radius = computed(() => {
    switch (this.shape()) {
      case 'circle':
      case 'pill':
        return 'var(--radius-pill)';
      case 'block':
        return 'var(--radius-card-compact)';
      default:
        return 'var(--radius-control)';
    }
  });
}
