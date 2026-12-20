import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  linkedSignal,
  model,
  output,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DisableScrollDirective } from '@brice150/socle-ui/disable-scroll';
import { EnterKeyUtility } from '@brice150/socle-ui/utils';

let nextInputId = 0;

/**
 * Champs numériques : on n'utilise pas `type="number"`, dont la valeur
 * devient vide tant que la saisie est intermédiaire (« 72, ») ; le
 * navigateur réécrit alors le champ et renvoie le curseur au début.
 * On saisit donc en texte (clavier décimal sur mobile), on filtre les
 * caractères et on transmet au formulaire un nombre au format « 72.5 ».
 */
const NumericText = {
  /** Garde chiffres, un seul séparateur décimal et un signe en tête. */
  sanitize(raw: string): string {
    let out = '';
    let separator = false;

    for (const char of raw) {
      if (char >= '0' && char <= '9') {
        out += char;
      } else if ((char === ',' || char === '.') && !separator) {
        separator = true;
        out += char;
      } else if (char === '-' && !out) {
        out += char;
      }
    }

    return out;
  },

  /** Valeur transmise au formulaire : point décimal, jamais intermédiaire. */
  toModel(text: string): string {
    if (!/\d/.test(text)) return '';

    return text.replace(',', '.').replace(/\.$/, '');
  },

  /** Affichage d'une valeur venue du formulaire, à la française. */
  toText(value: unknown): string {
    return String(value ?? '').replace('.', ',');
  },
};

@Component({
  selector: 'ui-input',
  imports: [DisableScrollDirective],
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
export class InputComponent implements ControlValueAccessor {
  /** Largeur du champ (« 8rem », « 50% ») ; par défaut, toute la largeur
   * disponible, ou la variable `--ui-control-width`. */
  readonly width = input<string | null>(null);
  readonly label = input<string>();
  readonly placeholder = input('');
  readonly type = input<
    'text' | 'number' | 'email' | 'password' | 'search' | 'url' | 'tel'
  >('text');
  readonly icon = input<string>();
  readonly suffix = input<string>();
  readonly hint = input<string>();
  readonly error = input<string>();
  readonly multiline = input(false);
  readonly autoGrow = input(false);
  /**
   * En mode multiligne : Entrée valide la saisie (émet `submitted`) et
   * Ctrl/Alt/Maj + Entrée insère un saut de ligne, comme sur Teams.
   */
  readonly submitOnEnter = input(false);
  readonly submitted = output<void>();
  readonly revealable = input(false);
  readonly autocomplete = input<string>();
  readonly value = model<string>('');

  readonly inputId = `ui-input-${nextInputId++}`;
  readonly disabled = signal(false);
  readonly revealed = signal(false);

  /**
   * Texte affiché dans le champ. Pour un nombre, il peut différer de
   * `value` (« 72, » pendant la frappe, « 72.5 » côté formulaire) : on ne
   * le réécrit que si la valeur change vraiment, pour ne pas déplacer le
   * curseur.
   */
  readonly text = linkedSignal<string, string>({
    source: () => this.value(),
    computation: (value, previous) => {
      if (this.type() !== 'number') return String(value ?? '');
      if (
        previous &&
        NumericText.toModel(previous.value) === String(value ?? '')
      )
        return previous.value;
      return NumericText.toText(value);
    },
  });

  effectiveType(): string {
    if (this.type() === 'number') return 'text';
    return this.revealable() && this.revealed() ? 'text' : this.type();
  }

  inputMode(): string | null {
    return this.type() === 'number' ? 'decimal' : null;
  }

  toggleReveal(): void {
    this.revealed.update((revealed) => !revealed);
  }

  private onChange: (value: string) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  handleInput(event: Event): void {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;

    if (this.type() === 'number' && !this.multiline()) {
      this.handleNumericInput(target as HTMLInputElement);
      return;
    }

    const value = target.value;
    this.value.set(value);
    this.onChange(value);
  }

  private handleNumericInput(target: HTMLInputElement): void {
    const raw = target.value;
    const text = NumericText.sanitize(raw);

    if (text !== raw) {
      const caret = NumericText.sanitize(
        raw.slice(0, target.selectionStart ?? raw.length),
      ).length;
      target.value = text;
      target.setSelectionRange(caret, caret);
    }

    const value = NumericText.toModel(text);
    this.text.set(text);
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
