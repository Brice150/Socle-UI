import { OverlayModule } from '@angular/cdk/overlay';
import {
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
import { moveListFocus } from '@brice150/socle-ui/utils';

export interface SelectOption {
  value: string;
  label: string;
  color?: string;
  icon?: string;
  /** Intertitre sous lequel ranger l'option ; les options d'un même groupe
   * doivent se suivre dans la liste. */
  group?: string;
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
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');

  readonly visibleOptions = computed(() => {
    const query = normalize(this.query());
    return query
      ? this.options().filter((option) =>
          normalize(option.label).includes(query),
        )
      : this.options();
  });

  /** La liste affichée, découpée à chaque changement de groupe. */
  readonly sections = computed(() => {
    const sections: { group?: string; options: SelectOption[] }[] = [];
    for (const option of this.visibleOptions()) {
      const last = sections.at(-1);
      if (last && last.group === option.group) {
        last.options.push(option);
      } else {
        sections.push({ group: option.group, options: [option] });
      }
    }
    return sections;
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

  /** Flèches sur le champ : ouvre la liste et y place le focus. */
  handleTriggerKey(event: Event): void {
    event.preventDefault();
    if (!this.open()) {
      this.toggle();
    }
    setTimeout(() => {
      const list = this.list()?.nativeElement;
      (
        list?.querySelector<HTMLElement>('.is-selected') ??
        list?.querySelector<HTMLElement>('[role="option"]')
      )?.focus();
    });
  }

  handlePanelKey(event: KeyboardEvent): void {
    if (moveListFocus(event, this.list()?.nativeElement)) {
      return;
    }
    // La liste vit dans un calque à part : on revient au champ avant de la
    // fermer, pour que Tab reparte de là.
    if (event.key === 'Escape' || event.key === 'Tab') {
      this.trigger().nativeElement.focus();
      this.close();
    }
  }

  select(option: SelectOption): void {
    this.value.set(option.value);
    this.onChange(option.value);
    this.close();
    this.trigger().nativeElement.focus();
  }
}
