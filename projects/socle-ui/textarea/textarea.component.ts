import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  output,
} from '@angular/core';
import {
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
} from '@angular/forms';
import { lengthErrors, UiLimitedField } from '@brice150/socle-ui/form-field';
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
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => TextareaComponent),
      multi: true,
    },
  ],
})
export class TextareaComponent extends UiLimitedField<string> {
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
  /** Longueur minimale (erreur `minlength` en dessous). */
  readonly minLength = input<number>();
  /** Longueur maximale : la frappe s'arrête, erreur `maxlength` au-delà. */
  readonly maxLength = input<number>();
  readonly value = model<string>('');

  protected readonly limits = computed(() => [
    this.minLength(),
    this.maxLength(),
  ]);

  protected limitErrors(value: unknown): ValidationErrors | null {
    return lengthErrors(value, this.minLength(), this.maxLength());
  }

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
    this.touch();
  }
}
