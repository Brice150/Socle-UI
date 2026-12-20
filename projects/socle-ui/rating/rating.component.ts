import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export type RatingStar = 'full' | 'half' | 'empty';

const STARS = [1, 2, 3, 4, 5];

@Component({
  selector: 'ui-rating',
  imports: [],
  templateUrl: './rating.component.html',
  styleUrl: './rating.component.css',
  host: { '[attr.title]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RatingComponent),
      multi: true,
    },
  ],
})
export class RatingComponent implements ControlValueAccessor {
  readonly readonly = input(false);
  readonly color = input<string>();
  readonly size = input(20);
  readonly label = input('Note');
  readonly value = model(0);

  readonly disabled = signal(false);
  readonly hovered = signal<number | null>(null);

  private onChange: (value: number) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  readonly shown = computed(() => this.hovered() ?? this.value());

  readonly shapes = computed<RatingStar[]>(() => {
    const current = this.shown();

    return STARS.map((star) => {
      if (current >= star) {
        return 'full';
      }

      return current >= star - 0.5 ? 'half' : 'empty';
    });
  });

  writeValue(value: number | null): void {
    this.value.set(value ?? 0);
  }

  registerOnChange(fn: (value: number) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  get interactive(): boolean {
    return !this.readonly() && !this.disabled();
  }

  starLabel(star: number): string {
    return star > 1 ? `Noter ${star} étoiles` : 'Noter 1 étoile';
  }

  hover(event: MouseEvent, star: number): void {
    if (!this.interactive) {
      return;
    }

    this.hovered.set(this.gradeFromMouse(event, star));
  }

  clearHover(): void {
    this.hovered.set(null);
  }

  pick(event: MouseEvent, star: number): void {
    if (!this.interactive) {
      return;
    }

    this.commit(this.gradeFromMouse(event, star));
  }

  pickWhole(star: number): void {
    if (!this.interactive) {
      return;
    }

    this.commit(star);
  }

  clear(): void {
    if (!this.interactive) {
      return;
    }

    this.commit(0);
  }

  private commit(grade: number): void {
    const next = grade === this.value() ? 0 : grade;

    this.hovered.set(null);
    this.value.set(next);
    this.onChange(next);
    this.onTouched();
  }

  private gradeFromMouse(event: MouseEvent, star: number): number {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();

    return event.clientX - rect.left < rect.width / 2 ? star - 0.5 : star;
  }
}
