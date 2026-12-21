import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  model,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiFormField } from '@brice150/socle-ui/form-field';

export interface RadioOption {
  value: string;
  label: string;
  hint?: string;
  disabled?: boolean;
}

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
export class RadioGroupComponent extends UiFormField<string> {
  readonly legend = input.required<string>();
  readonly options = input.required<RadioOption[]>();
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  /** Options présentées en cartes (bordure, aide sous le libellé). */
  readonly cards = input(false);
  readonly value = model<string>('');

  /** Nom commun des boutons radio du groupe. */
  readonly name = this.fieldId;

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  select(option: RadioOption): void {
    this.value.set(option.value);
    this.onChange(option.value);
  }

  handleBlur(): void {
    this.onTouched();
  }
}
