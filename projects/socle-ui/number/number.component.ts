import {
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  linkedSignal,
  model,
} from '@angular/core';
import {
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  ValidationErrors,
} from '@angular/forms';
import { rangeErrors, UiLimitedField } from '@brice150/socle-ui/form-field';

/** Règles de saisie : séparateur décimal et signe permis ou non. */
interface NumericRules {
  decimals: boolean;
  negative: boolean;
}

/**
 * On n'utilise pas `type="number"`, dont la valeur devient vide tant que
 * la saisie est intermédiaire (« 72, ») ; le navigateur réécrit alors le
 * champ et renvoie le curseur au début. On saisit donc en texte (clavier
 * numérique sur mobile), on retire tout ce qui n'est pas permis et on
 * transmet au formulaire un nombre.
 */
export const NumericText = {
  /** Garde les chiffres, un seul séparateur décimal (virgule ou point) et
   * un signe en tête, selon les règles. */
  sanitize(raw: string, rules: NumericRules): string {
    let out = '';
    let separator = false;

    for (const char of raw) {
      if (char >= '0' && char <= '9') {
        out += char;
      } else if (
        (char === ',' || char === '.') &&
        rules.decimals &&
        !separator
      ) {
        separator = true;
        out += char;
      } else if (char === '-' && rules.negative && !out) {
        out += char;
      }
    }

    return out;
  },

  /** Nombre transmis au formulaire ; `null` tant que la saisie n'en est pas un. */
  toModel(text: string): number | null {
    if (!/\d/.test(text)) return null;

    const value = Number(text.replace(',', '.').replace(/\.$/, ''));
    return Number.isFinite(value) ? value : null;
  },

  /** Affichage d'une valeur venue du formulaire, à la française. */
  toText(value: number | string | null | undefined): string {
    return value === null || value === undefined
      ? ''
      : String(value).replace('.', ',');
  },
};

/**
 * Champ numérique : les lettres et autres caractères sont refusés pendant
 * la frappe. `decimals` permet la virgule (ou le point), `negative` le
 * signe moins. La valeur est un `number`, ou `null` quand le champ est vide.
 */
@Component({
  selector: 'ui-number',
  imports: [],
  templateUrl: './number.component.html',
  styleUrl: './number.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.width]': 'width()' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NumberComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => NumberComponent),
      multi: true,
    },
  ],
})
export class NumberComponent extends UiLimitedField<number | null> {
  /** Largeur du champ (« 8rem », « 50% ») ; par défaut, toute la largeur
   * disponible, ou la variable `--ui-control-width`. */
  readonly width = input<string | null>(null);
  readonly label = input<string>();
  /** Masque le libellé à l'écran (il reste lu par les lecteurs d'écran). */
  readonly hideLabel = input(false);
  readonly placeholder = input('');
  readonly icon = input<string>();
  /** Unité affichée à droite (« € », « kg »). */
  readonly suffix = input<string>();
  /** Autorise les décimales (virgule ou point). */
  readonly decimals = input(true);
  /** Autorise les nombres négatifs (signe moins en tête). */
  readonly negative = input(false);
  /** Plus petite valeur admise (erreur `min` en dessous). */
  readonly min = input<number>();
  /** Plus grande valeur admise (erreur `max` au-dessus). */
  readonly max = input<number>();
  readonly value = model<number | null>(null);

  protected readonly limits = computed(() => [this.min(), this.max()]);

  protected limitErrors(value: unknown): ValidationErrors | null {
    return rangeErrors(value, this.min(), this.max());
  }

  private readonly rules = computed<NumericRules>(() => ({
    decimals: this.decimals(),
    negative: this.negative(),
  }));

  /** Clavier du téléphone : avec ou sans séparateur décimal. */
  readonly inputMode = computed(() =>
    this.decimals() ? 'decimal' : 'numeric',
  );

  /**
   * Texte affiché. Il peut différer de `value` (« 72, » pendant la frappe,
   * 72 côté formulaire) : on ne le réécrit que si la valeur change
   * vraiment, pour ne pas déplacer le curseur.
   */
  readonly text = linkedSignal<number | null, string>({
    source: () => this.value(),
    computation: (value, previous) => {
      if (previous && NumericText.toModel(previous.value) === value) {
        return previous.value;
      }
      return NumericText.toText(value);
    },
  });

  writeValue(value: number | string | null): void {
    // Un formulaire peut encore fournir une chaîne (« 72.5 ») : on la lit.
    this.value.set(
      typeof value === 'string' ? NumericText.toModel(value) : (value ?? null),
    );
  }

  handleInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    const raw = target.value;
    const text = NumericText.sanitize(raw, this.rules());

    if (text !== raw) {
      const caret = NumericText.sanitize(
        raw.slice(0, target.selectionStart ?? raw.length),
        this.rules(),
      ).length;
      target.value = text;
      target.setSelectionRange(caret, caret);
    }

    const value = NumericText.toModel(text);
    this.text.set(text);
    this.value.set(value);
    this.onChange(value);
  }

  handleBlur(): void {
    this.touch();
  }
}
