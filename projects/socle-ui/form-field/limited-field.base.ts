import { computed, Directive, effect, Signal, signal } from '@angular/core';
import { AbstractControl, ValidationErrors, Validator } from '@angular/forms';
import { UiFormField } from './form-field.base';
import { limitMessage } from './limits';

/**
 * Champ à limites (longueur, plage ou format). Les limites valent comme validateurs
 * du formulaire réactif et, une fois le champ quitté, affichent leur propre
 * message ; `error` reste prioritaire.
 */
@Directive()
export abstract class UiLimitedField<T>
  extends UiFormField<T>
  implements Validator
{
  private readonly touched = signal(false);
  private onValidatorChange: () => void = () => undefined;

  abstract readonly value: Signal<T>;

  /** Limites en cours : borne basse et borne haute. */
  protected abstract readonly limits: Signal<unknown[]>;

  /** Erreurs de limite d'une valeur. */
  protected abstract limitErrors(value: unknown): ValidationErrors | null;

  override readonly shownError = computed(
    () =>
      this.error() ||
      (this.touched() ? this.message(this.limitErrors(this.value())) : ''),
  );

  constructor() {
    super();
    let previous: string | undefined;
    effect(() => {
      // Le formulaire revalide quand une limite change (pas au premier tour).
      const limits = JSON.stringify(this.limits());
      if (previous !== undefined && previous !== limits) {
        this.onValidatorChange();
      }
      previous = limits;
    });
  }

  /** Texte d'une erreur de limite ou de format. */
  protected message(errors: ValidationErrors | null): string {
    return limitMessage(errors);
  }

  validate(control: AbstractControl): ValidationErrors | null {
    return this.limitErrors(control.value);
  }

  registerOnValidatorChange(fn: () => void): void {
    this.onValidatorChange = fn;
  }

  protected touch(): void {
    this.touched.set(true);
    this.onTouched();
  }
}
