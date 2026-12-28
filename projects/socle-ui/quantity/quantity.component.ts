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
 * Quantité avec boutons − et + (panier, portions, nombre de places). La
 * valeur reste dans [min, max] ; la saisie directe est acceptée et ramenée
 * dans la plage en quittant le champ. Flèches haut/bas : ± `step`.
 */
@Component({
  selector: 'ui-quantity',
  templateUrl: './quantity.component.html',
  styleUrl: './quantity.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => QuantityComponent),
      multi: true,
    },
  ],
})
export class QuantityComponent extends UiFormField<number> {
  readonly label = input.required<string>();
  /** Masque le libellé à l'écran (il reste lu par les lecteurs d'écran). */
  readonly hideLabel = input(false);
  /** `undefined` (formulaire sans règle `min`) vaut la borne par défaut. */
  readonly min = input(0, {
    transform: (value: number | undefined) => value ?? 0,
  });
  readonly max = input(Number.MAX_SAFE_INTEGER, {
    transform: (value: number | undefined) => value ?? Number.MAX_SAFE_INTEGER,
  });
  readonly step = input(1);
  readonly unit = input('');
  /** Aide sous le champ, reliée par `aria-describedby`. */
  readonly value = model(0);

  readonly canDecrease = computed(
    () => !this.isDisabled() && this.value() > this.min(),
  );
  readonly canIncrease = computed(
    () => !this.isDisabled() && this.value() < this.max(),
  );

  writeValue(value: number | null): void {
    this.value.set(this.clamp(value ?? this.min()));
  }

  decrease(): void {
    this.commit(this.value() - this.step());
  }

  increase(): void {
    this.commit(this.value() + this.step());
  }

  handleInput(event: Event): void {
    const text = (event.target as HTMLInputElement).value.replace(',', '.');
    const value = Number(text);
    if (text.trim() !== '' && Number.isFinite(value)) {
      this.value.set(value);
      this.onChange(value);
    }
  }

  handleBlur(event: Event): void {
    this.commit(this.value());
    (event.target as HTMLInputElement).value = String(this.value());
    this.onTouched();
  }

  handleKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.increase();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.decrease();
    }
  }

  private commit(value: number): void {
    const next = this.clamp(value);
    this.value.set(next);
    this.onChange(next);
  }

  private clamp(value: number): number {
    return Math.min(this.max(), Math.max(this.min(), value));
  }
}
