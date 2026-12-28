import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiFormField } from '@brice150/socle-ui/form-field';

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
export class SliderComponent extends UiFormField<number> {
  readonly label = input.required<string>();
  /** Masque le libellé à l'écran (il reste lu par les lecteurs d'écran). */
  readonly hideLabel = input(false);
  /** `undefined` (formulaire sans règle `min`) vaut la borne par défaut. */
  readonly min = input(0, {
    transform: (value: number | undefined) => value ?? 0,
  });
  readonly max = input(100, {
    transform: (value: number | undefined) => value ?? 100,
  });
  readonly step = input(1);
  readonly unit = input('');
  readonly showValue = input(true);
  /** Libellés sous les extrémités (« Doux », « Fort »). */
  readonly minLabel = input<string>();
  readonly maxLabel = input<string>();
  readonly value = model(0);

  readonly valueText = computed(() =>
    `${this.value().toLocaleString('fr-FR')} ${this.unit()}`.trim(),
  );

  /** Part remplie de la piste, pour colorer la partie avant le curseur. */
  readonly fill = computed(() => {
    const span = this.max() - this.min();
    return span > 0 ? ((this.value() - this.min()) / span) * 100 : 0;
  });

  writeValue(value: number | null): void {
    this.value.set(value ?? this.min());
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
