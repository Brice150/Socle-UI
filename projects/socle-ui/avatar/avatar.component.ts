import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
} from '@angular/core';

@Component({
  selector: 'ui-avatar',
  imports: [],
  templateUrl: './avatar.component.html',
  styleUrl: './avatar.component.css',
  host: {
    '[style.width.px]': 'size()',
    '[style.height.px]': 'size()',
    '[style.font-size.px]': 'size() * 0.5',
    '[style.background-color]': 'showPhoto() ? "transparent" : color()',
    '[attr.title]': 'tooltip() ? name() : null',
  },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvatarComponent {
  readonly name = input<string>('');
  readonly color = input<string>('var(--accent)');
  readonly photo = input<string>('');
  /** Remplace l'initiale ; la photo reste prioritaire. */
  readonly emoji = input<string>('');
  readonly size = input<number>(30);
  readonly tooltip = input<boolean>(true);

  readonly failed = linkedSignal({
    source: this.photo,
    computation: () => false,
  });

  readonly showPhoto = computed(() => !!this.photo() && !this.failed());

  readonly letter = computed(() => {
    const trimmed = (this.name() ?? '').trim();
    return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
  });
}
