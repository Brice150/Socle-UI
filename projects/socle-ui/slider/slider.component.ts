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

let nextSliderId = 0;

/**
 * Curseur de valeur sur une plage (`input type="range"` natif) : clavier,
 * lecteurs d'écran et mobile fonctionnent d'office. La valeur affichée et
 * annoncée (`aria-valuetext`) porte l'unité (« 18 °C »).
 */
@Component({
  selector: 'ui-slider',
  templateUrl: './slider.component.html',
  styleUrl: './slider.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SliderComponent),
      multi: true,
    },
  ],
})
export class SliderComponent implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly min = input(0);
  readonly max = input(100);
  readonly step = input(1);
  readonly unit = input('');
  readonly showValue = input(true);
  /** Libellés sous les extrémités (« Doux », « Fort »). */
  readonly minLabel = input<string>();
  readonly maxLabel = input<string>();
  readonly value = model(0);

  readonly fieldId = `ui-slider-${nextSliderId++}`;
  readonly disabled = signal(false);

  readonly valueText = computed(() =>
    `${this.value().toLocaleString('fr-FR')} ${this.unit()}`.trim(),
  );

  /** Part remplie de la piste, pour colorer la partie avant le curseur. */
  readonly fill = computed(() => {
    const span = this.max() - this.min();
    return span > 0 ? ((this.value() - this.min()) / span) * 100 : 0;
  });

  private onChange: (value: number) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: number | null): void {
    this.value.set(value ?? this.min());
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

  handleInput(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.value.set(value);
    this.onChange(value);
  }

  handleBlur(): void {
    this.onTouched();
  }
}
