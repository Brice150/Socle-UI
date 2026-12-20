import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface RadioOption {
  value: string;
  label: string;
  hint?: string;
  disabled?: boolean;
}

let nextRadioGroupId = 0;

/**
 * Choix unique dans une liste, en boutons radio natifs regroupés dans un
 * `fieldset` dont la légende nomme la question (RGAA 11.5 et 11.6). Les
 * flèches passent d'une option à l'autre, comme pour tout groupe radio.
 */
@Component({
  selector: 'ui-radio-group',
  templateUrl: './radio-group.component.html',
  styleUrl: './radio-group.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RadioGroupComponent),
      multi: true,
    },
  ],
})
export class RadioGroupComponent implements ControlValueAccessor {
  readonly legend = input.required<string>();
  readonly options = input.required<RadioOption[]>();
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  /** Options présentées en cartes (bordure, aide sous le libellé). */
  readonly cards = input(false);
  readonly error = input<string>();
  readonly value = model<string>('');

  readonly name = `ui-radio-group-${nextRadioGroupId++}`;
  readonly disabled = signal(false);

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  select(option: RadioOption): void {
    this.value.set(option.value);
    this.onChange(option.value);
  }

  handleBlur(): void {
    this.onTouched();
  }
}
