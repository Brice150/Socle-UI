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

let nextSwitchId = 0;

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
export class SwitchComponent implements ControlValueAccessor {
  readonly label = input.required<string>();
  /** Aide sous le libellé, reliée au champ par `aria-describedby`. */
  readonly hint = input<string>();
  readonly error = input<string>();
  /** `inline` : interrupteur puis libellé ; `row` : ligne de réglage. */
  readonly layout = input<'inline' | 'row'>('inline');
  /** Icône Boxicons affichée en tête de ligne (`bx-bell`…). */
  readonly icon = input<string>();
  /** Désactive l'interrupteur hors formulaire réactif. */
  readonly disabled = input(false);
  readonly checked = model(false);

  readonly fieldId = `ui-switch-${nextSwitchId++}`;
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
