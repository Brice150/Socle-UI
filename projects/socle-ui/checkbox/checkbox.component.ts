import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  model,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiFormField } from '@brice150/socle-ui/form-field';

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
export class CheckboxComponent extends UiFormField<boolean> {
  /** Libellé texte ; un libellé riche (lien…) se passe en contenu projeté. */
  readonly label = input('');
  /** État « en partie » (case parente d'une liste partiellement cochée). */
  readonly indeterminate = input(false);
  readonly checked = model(false);

  protected override readonly keepsHintWithError = true;

  writeValue(value: boolean | null): void {
    this.checked.set(!!value);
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
