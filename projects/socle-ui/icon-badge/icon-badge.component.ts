import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

export type IconBadgeSize = 'sm' | 'md';

@Component({
  selector: 'ui-icon-badge',
  imports: [],
  templateUrl: './icon-badge.component.html',
  styleUrl: './icon-badge.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IconBadgeComponent {
  readonly icon = input.required<string>();
  readonly color = input<string>();
  readonly size = input<IconBadgeSize>('sm');

  readonly tint = computed(() => {
    const color = this.color();

    return color ? `${color}1f` : undefined;
  });
}
