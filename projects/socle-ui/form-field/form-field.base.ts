import { computed, Directive, input, Signal, signal } from '@angular/core';
import { ControlValueAccessor } from '@angular/forms';

let nextFieldId = 0;

/**
 * Socle commun des champs de formulaire : aide, erreur, désactivation et
 * branchement `ControlValueAccessor`. Tous les champs exposent ainsi la
 * même API :
 *
 * - `hint` : aide sous le champ ;
 * - `error` : message d'erreur ; il remplace l'aide, colore le champ et
 *   pose `aria-invalid` ;
 * - `disabled` : désactive le champ hors formulaire réactif (le formulaire
 *   peut aussi le faire, l'un ou l'autre suffit).
 *
 * Aide et erreur sont reliées au champ par `aria-describedby`
 * (`describedBy()`, identifiants `hintId` et `errorId`).
 */
@Directive()
export abstract class UiFormField<T> implements ControlValueAccessor {
  /** Aide sous le champ, reliée par `aria-describedby`. */
  readonly hint = input<string>();
  /** Message d'erreur : remplace l'aide et marque le champ invalide. */
  readonly error = input<string>();
  /** Désactive le champ hors formulaire réactif. */
  readonly disabled = input(false);

  /** Identifiant du contrôle natif (ou du déclencheur) du champ. */
  readonly fieldId = `ui-field-${nextFieldId++}`;
  readonly labelId = `${this.fieldId}-label`;
  readonly hintId = `${this.fieldId}-hint`;
  readonly errorId = `${this.fieldId}-error`;

  private readonly formDisabled = signal(false);
  /** Désactivé par l'entrée `disabled` ou par le formulaire. */
  readonly isDisabled = computed(() => this.disabled() || this.formDisabled());
  /** Erreur affichée : `error`, ou celle d'une limite du champ. */
  readonly shownError: Signal<string | undefined> = computed(() =>
    this.error(),
  );

  /**
   * L'aide reste-t-elle affichée avec l'erreur ? Non pour les champs de
   * saisie (l'erreur prend sa place), oui quand l'aide décrit l'option
   * (case à cocher, interrupteur, contraintes d'un envoi de fichiers).
   */
  protected readonly keepsHintWithError: boolean = false;

  protected onChange: (value: T) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  /** Identifiants de l'aide et de l'erreur affichées, pour `aria-describedby`. */
  describedBy(): string | null {
    const ids = [
      this.showsHint() ? this.hintId : '',
      this.shownError() ? this.errorId : '',
    ].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  }

  /** L'aide est-elle affichée ? */
  showsHint(): boolean {
    return !!this.hint() && (this.keepsHintWithError || !this.shownError());
  }

  abstract writeValue(value: T | null): void;

  registerOnChange(fn: (value: T) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.formDisabled.set(isDisabled);
  }
}
