import { OverlayModule } from '@angular/cdk/overlay';
import {
  Component,
  ElementRef,
  computed,
  effect,
  forwardRef,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NG_VALUE_ACCESSOR } from '@angular/forms';
import { UiFormField } from '@brice150/socle-ui/form-field';
import { StringUtility, moveListFocus } from '@brice150/socle-ui/utils';

export interface AutocompleteOption {
  value: string;
  label: string;
  hint?: string;
  color?: string;
  icon?: string;
  removable?: boolean;
}

@Component({
  selector: 'ui-autocomplete',
  imports: [OverlayModule],
  templateUrl: './autocomplete.component.html',
  styleUrl: './autocomplete.component.css',
  host: { '[style.width]': 'width()' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AutocompleteComponent),
      multi: true,
    },
  ],
})
export class AutocompleteComponent extends UiFormField<string> {
  /** Largeur du champ (« 8rem », « 50% ») ; par défaut, toute la largeur
   * disponible, ou la variable `--ui-control-width`. */
  readonly width = input<string | null>(null);
  /** Libellé affiché au-dessus du champ ; à défaut, le texte indicatif
   * sert de nom accessible. */
  readonly label = input<string>();
  /** Masque le libellé à l'écran (il reste lu par les lecteurs d'écran). */
  readonly hideLabel = input(false);
  readonly options = input.required<AutocompleteOption[]>();
  readonly placeholder = input('Rechercher…');
  readonly icon = input<string>();
  readonly emptyLabel = input('Aucun résultat');
  readonly createLabel = input<string>();
  /** Longueur maximale de la saisie. */
  readonly maxLength = input<number>();
  readonly freeText = input(false);
  readonly resetOnSelect = input(false);
  readonly filter = input(true);
  readonly clearOnPick = input(true);
  readonly value = model<string>('');
  readonly create = output<string>();
  readonly picked = output<AutocompleteOption>();
  readonly submitted = output<string>();
  readonly removed = output<AutocompleteOption>();

  readonly panelId = `${this.fieldId}-panel`;
  readonly open = signal(false);
  readonly panelWidth = signal(0);
  readonly query = model('');

  private readonly field =
    viewChild.required<ElementRef<HTMLElement>>('fieldRef');
  private readonly input =
    viewChild.required<ElementRef<HTMLInputElement>>('inputRef');

  private readonly list = viewChild<ElementRef<HTMLElement>>('list');

  private refocusing = false;

  readonly selected = computed(() =>
    this.options().find((option) => option.value === this.value()),
  );

  readonly matches = computed(() => {
    const query = StringUtility.normalize(this.query());

    if (!query || !this.filter()) {
      return this.options();
    }

    return this.options().filter((option) =>
      StringUtility.normalize(option.label).includes(query),
    );
  });

  readonly canCreate = computed(() => {
    const query = this.query().trim();

    if (!this.createLabel() || !query) {
      return false;
    }

    const normalized = StringUtility.normalize(query);

    return !this.options().some(
      (option) => StringUtility.normalize(option.label) === normalized,
    );
  });

  constructor() {
    super();
    effect(() => {
      const selected = this.selected();

      if (selected && !this.open()) {
        this.query.set(selected.label);
      }
    });
  }

  writeValue(value: string | null): void {
    this.value.set(value ?? '');

    if (!value) {
      this.query.set('');
    }
  }

  handleInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.openPanel();

    if (this.value()) {
      this.value.set('');
      this.onChange('');
    }
  }

  handleFocus(): void {
    if (!this.refocusing) {
      this.openPanel();
    }
  }

  openPanel(): void {
    if (this.isDisabled() || this.open()) {
      return;
    }

    this.panelWidth.set(this.field().nativeElement.offsetWidth);
    this.open.set(true);
  }

  close(): void {
    if (!this.open()) {
      return;
    }

    this.open.set(false);
    this.query.set(this.selected()?.label ?? this.query());
    this.onTouched();
  }

  clear(): void {
    this.query.set('');
    this.value.set('');
    this.onChange('');
    this.input().nativeElement.focus();
    this.openPanel();
  }

  select(option: AutocompleteOption): void {
    if (this.freeText()) {
      this.open.set(false);
      this.picked.emit(option);
      this.query.set(this.clearOnPick() ? '' : option.label);
      this.refocus();
      return;
    }

    this.value.set(option.value);
    this.query.set(option.label);
    this.onChange(option.value);
    this.open.set(false);
    this.onTouched();

    if (this.resetOnSelect()) {
      this.value.set('');
      this.query.set('');
    }

    this.refocus();
  }

  remove(option: AutocompleteOption): void {
    this.removed.emit(option);
    this.refocus();
  }

  /** Flèche vers le bas dans le champ : entre dans la liste. */
  handleArrowDown(event: Event): void {
    event.preventDefault();
    this.openPanel();
    setTimeout(() =>
      this.list()
        ?.nativeElement.querySelector<HTMLElement>('[role="option"]')
        ?.focus(),
    );
  }

  handlePanelKey(event: KeyboardEvent): void {
    const list = this.list()?.nativeElement;
    const first = list?.querySelector('[role="option"]');

    if (event.key === 'ArrowUp' && document.activeElement === first) {
      event.preventDefault();
      this.refocus();
      return;
    }
    if (moveListFocus(event, list)) {
      return;
    }
    if (event.key === 'Escape' || event.key === 'Tab') {
      this.refocus();
      this.close();
    }
  }

  private refocus(): void {
    this.refocusing = true;
    this.input().nativeElement.focus();
    this.refocusing = false;
  }

  submitCreate(): void {
    this.open.set(false);
    this.create.emit(this.query().trim());

    if (this.resetOnSelect()) {
      this.query.set('');
    }
  }

  handleEnter(): void {
    if (this.freeText()) {
      this.open.set(false);
      this.submitted.emit(this.query().trim());
      return;
    }

    const first = this.matches()[0];

    if (first) {
      this.select(first);
      return;
    }

    if (this.canCreate()) {
      this.submitCreate();
    }
  }
}
