import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  model,
  signal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiFormField } from '@brice150/socle-ui/form-field';

/** Types de saisie sur une ligne ; les nombres ont `ui-number-field` et le
 * texte sur plusieurs lignes `ui-textarea`. */
export type InputType =
  'text' | 'email' | 'password' | 'search' | 'url' | 'tel';

/** Champ texte sur une ligne. */
@Component({
  selector: 'ui-input',
  imports: [],
  templateUrl: './input.component.html',
  styleUrl: './input.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.width]': 'width()' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true,
    },
  ],
})
export class InputComponent extends UiFormField<string> {
  /** Largeur du champ (« 8rem », « 50% ») ; par défaut, toute la largeur
   * disponible, ou la variable `--ui-control-width`. */
  readonly width = input<string | null>(null);
  readonly label = input<string>();
  /** Masque le libellé à l'écran (il reste lu par les lecteurs d'écran). */
  readonly hideLabel = input(false);
  readonly placeholder = input('');
  readonly type = input<InputType>('text');
  readonly icon = input<string>();
  readonly suffix = input<string>();
  /** Bouton œil pour afficher un mot de passe en clair. */
  readonly revealable = input(false);
  readonly autocomplete = input<string>();
  readonly value = model<string>('');

  readonly revealed = signal(false);

  effectiveType(): string {
    return this.revealable() && this.revealed() ? 'text' : this.type();
  }

  toggleReveal(): void {
    this.revealed.update((revealed) => !revealed);
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  handleInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.value.set(value);
    this.onChange(value);
  }

  handleBlur(): void {
    this.onTouched();
  }
}
