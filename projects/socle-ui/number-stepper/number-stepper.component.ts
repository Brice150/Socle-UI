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

let nextStepperId = 0;

/**
 * Quantité avec boutons − et + (panier, portions, nombre de places). La
 * valeur reste dans [min, max] ; la saisie directe est acceptée et ramenée
 * dans la plage en quittant le champ. Flèches haut/bas : ± `step`.
 */
@Component({
  selector: 'ui-number-stepper',
  templateUrl: './number-stepper.component.html',
  styleUrl: './number-stepper.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NumberStepperComponent),
      multi: true,
    },
  ],
})
export class NumberStepperComponent implements ControlValueAccessor {
  readonly label = input.required<string>();
  /** Masque le libellé à l'écran (il reste lu par les lecteurs d'écran). */
  readonly hideLabel = input(false);
  readonly min = input(0);
  readonly max = input(Number.MAX_SAFE_INTEGER);
  readonly step = input(1);
  readonly unit = input('');
  /** Aide sous le champ, reliée par `aria-describedby`. */
  readonly hint = input<string>();
  readonly value = model(0);

  readonly fieldId = `ui-number-stepper-${nextStepperId++}`;
  readonly disabled = signal(false);

  readonly canDecrease = computed(
    () => !this.disabled() && this.value() > this.min(),
  );
  readonly canIncrease = computed(
    () => !this.disabled() && this.value() < this.max(),
  );

  private onChange: (value: number) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: number | null): void {
    this.value.set(this.clamp(value ?? this.min()));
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
