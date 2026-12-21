import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  model,
  output,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiFormField } from '@brice150/socle-ui/form-field';
import { EnterKeyUtility } from '@brice150/socle-ui/utils';

/** Champ texte sur plusieurs lignes. */
@Component({
  selector: 'ui-textarea',
  imports: [],
  templateUrl: './textarea.component.html',
  styleUrl: './textarea.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.width]': 'width()' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TextareaComponent),
      multi: true,
    },
  ],
})
export class TextareaComponent extends UiFormField<string> {
  /** Largeur du champ (« 20rem », « 50% ») ; par défaut, toute la largeur
   * disponible, ou la variable `--ui-control-width`. */
  readonly width = input<string | null>(null);
  readonly label = input<string>();
  /** Masque le libellé à l'écran (il reste lu par les lecteurs d'écran). */
  readonly hideLabel = input(false);
  readonly placeholder = input('');
  readonly icon = input<string>();
  /** Part d'une ligne et grandit avec le texte (jusqu'à 320 px). */
  readonly autoGrow = input(false);
  /**
   * Entrée valide la saisie (émet `submitted`) et Ctrl/Alt/Maj + Entrée
   * insère un saut de ligne, comme sur Teams.
   */
  readonly submitOnEnter = input(false);
  readonly submitted = output<void>();
  readonly value = model<string>('');

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  handleInput(event: Event): void {
    const value = (event.target as HTMLTextAreaElement).value;
    this.value.set(value);
    this.onChange(value);
  }

  handleKeydown(event: KeyboardEvent): void {
    if (!this.submitOnEnter()) return;

    const action = EnterKeyUtility.handle(event);
    if (action === 'submit') {
      this.submitted.emit();
    } else if (action === 'newline') {
      const value = (event.target as HTMLTextAreaElement).value;
      this.value.set(value);
      this.onChange(value);
    }
  }

  handleBlur(): void {
    this.onTouched();
  }
}
