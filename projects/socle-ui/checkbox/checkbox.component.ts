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

let nextCheckboxId = 0;

/**
 * Case à cocher avec libellé cliquable, aide et erreur reliées au champ
 * (`aria-describedby`), compatible avec les formulaires Angular.
 */
@Component({
  selector: 'ui-checkbox',
  templateUrl: './checkbox.component.html',
  styleUrl: './checkbox.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CheckboxComponent),
      multi: true,
    },
  ],
})
export class CheckboxComponent implements ControlValueAccessor {
  /** Libellé texte ; un libellé riche (lien…) se passe en contenu projeté. */
  readonly label = input('');
  /** Aide sous le libellé, reliée au champ par `aria-describedby`. */
  readonly hint = input<string>();
  readonly error = input<string>();
  /** État « en partie » (case parente d'une liste partiellement cochée). */
  readonly indeterminate = input(false);
  /** Désactive la case hors formulaire réactif. */
  readonly disabled = input(false);
  readonly checked = model(false);

  readonly fieldId = `ui-checkbox-${nextCheckboxId++}`;
  private readonly formDisabled = signal(false);
  readonly isDisabled = computed(() => this.formDisabled() || this.disabled());

  private onChange: (value: boolean) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  describedBy(): string | null {
    const ids = [
      this.hint() ? `${this.fieldId}-hint` : '',
      this.error() ? `${this.fieldId}-error` : '',
    ].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  }

  writeValue(value: boolean | null): void {
    this.checked.set(!!value);
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }

  handleChange(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    // Le formulaire d'abord : un écouteur de checkedChange peut ainsi
    // corriger la valeur (case qui ne doit pas rester décochée…).
    this.onChange(checked);
    this.checked.set(checked);
  }

  handleBlur(): void {
    this.onTouched();
  }
}
