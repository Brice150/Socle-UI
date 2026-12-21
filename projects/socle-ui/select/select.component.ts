import { OverlayModule } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiFormField } from '@brice150/socle-ui/form-field';

export interface SelectOption {
  value: string;
  label: string;
  color?: string;
  icon?: string;
}

/** Comparaison sans casse ni accents (« eleve » trouve « Élevé »). */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

@Component({
  selector: 'ui-select',
  imports: [OverlayModule],
  templateUrl: './select.component.html',
  styleUrl: './select.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.width]': 'width()' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true,
    },
  ],
})
export class SelectComponent extends UiFormField<string> {
  /** Largeur du champ (« 8rem », « 50% ») ; par défaut, toute la largeur
   * disponible, ou la variable `--ui-control-width`. */
  readonly width = input<string | null>(null);
  /** Libellé affiché au-dessus du champ ; à défaut, le texte indicatif
   * sert de nom accessible. */
  readonly label = input<string>();
  /** Masque le libellé à l'écran (il reste lu par les lecteurs d'écran). */
  readonly hideLabel = input(false);
  readonly options = input.required<SelectOption[]>();
  readonly placeholder = input('Sélectionner');
  /** Ajoute un champ de recherche en tête de la liste (longues listes). */
  readonly searchable = input(false);
  readonly searchPlaceholder = input('Rechercher…');
  readonly value = model<string>('');
  readonly query = signal('');

  readonly panelId = `${this.fieldId}-panel`;
  readonly open = signal(false);
  readonly panelWidth = signal(0);

  private readonly trigger =
    viewChild.required<ElementRef<HTMLElement>>('trigger');
  private readonly search = viewChild<ElementRef<HTMLInputElement>>('search');

  readonly visibleOptions = computed(() => {
    const query = normalize(this.query());
    return query
      ? this.options().filter((option) =>
          normalize(option.label).includes(query),
        )
      : this.options();
  });

  readonly selected = computed(() =>
    this.options().find((option) => option.value === this.value()),
  );

  writeValue(value: string | null): void {
    this.value.set(value ?? '');
  }

  toggle(): void {
    if (this.isDisabled()) {
      return;
    }

    if (this.open()) {
      this.close();
      return;
    }

    this.panelWidth.set(this.trigger().nativeElement.offsetWidth);
    this.query.set('');
    this.open.set(true);
  }

  /** Place le focus dans la recherche dès que la liste s'affiche. */
  focusSearch(): void {
    setTimeout(() => this.search()?.nativeElement.focus());
  }

  close(): void {
    this.open.set(false);
    this.onTouched();
  }

  select(option: SelectOption): void {
    this.value.set(option.value);
    this.onChange(option.value);
    this.close();
    this.trigger().nativeElement.focus();
  }
}
