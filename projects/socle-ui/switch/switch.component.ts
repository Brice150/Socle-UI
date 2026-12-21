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
 * Interrupteur marche/arrêt (`role="switch"`) pour un réglage appliqué
 * aussitôt, compatible avec les formulaires Angular.
 *
 * `layout="row"` en fait une ligne de réglage : icône (ou contenu projeté
 * avec l'attribut `leading`, un avatar par exemple), libellé et aide à
 * gauche, interrupteur à droite.
 */
@Component({
  selector: 'ui-switch',
  templateUrl: './switch.component.html',
  styleUrl: './switch.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SwitchComponent),
      multi: true,
    },
  ],
})
export class SwitchComponent extends UiFormField<boolean> {
  readonly label = input.required<string>();
  /** `inline` : interrupteur puis libellé ; `row` : ligne de réglage. */
  readonly layout = input<'inline' | 'row'>('inline');
  /** Icône Boxicons affichée en tête de ligne (`bx-bell`…). */
  readonly icon = input<string>();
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
