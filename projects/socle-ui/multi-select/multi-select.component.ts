import { OverlayModule } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  forwardRef,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { normalize, SelectOption } from '@brice150/socle-ui/select';

let nextMultiSelectId = 0;

/**
 * Liste déroulante à choix multiples : chaque option se coche, la recherche
 * filtre les longues listes, « Tout effacer » vide la sélection. Le champ
 * résume la sélection (« Logement, Loisirs » ou « 4 sélectionnés »).
 */
@Component({
  selector: 'ui-multi-select',
  imports: [OverlayModule],
  templateUrl: './multi-select.component.html',
  styleUrl: './multi-select.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.width]': 'width()' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MultiSelectComponent),
      multi: true,
    },
  ],
})
export class MultiSelectComponent implements ControlValueAccessor {
  readonly options = input.required<SelectOption[]>();
  readonly placeholder = input('Sélectionner');
  /** Nom accessible du champ quand aucun libellé visible ne le nomme. */
  readonly label = input<string>();
  readonly searchable = input(false);
  readonly searchPlaceholder = input('Rechercher…');
  /** Au-delà, le résumé affiche un nombre plutôt que les libellés. */
  readonly maxLabels = input(2);
  readonly width = input<string | null>(null);
  readonly value = model<string[]>([]);

  readonly panelId = `ui-multi-select-${nextMultiSelectId++}`;
  readonly open = signal(false);
  readonly query = signal('');
  readonly panelWidth = signal(0);
  readonly disabled = signal(false);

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

  readonly summary = computed(() => {
    const selected = this.options().filter((option) =>
      this.value().includes(option.value),
    );

    if (!selected.length) return '';
    if (selected.length > this.maxLabels()) {
      return `${selected.length} sélectionnés`;
    }
    return selected.map((option) => option.label).join(', ');
  });

  private onChange: (value: string[]) => void = () => undefined;
  private onTouched: () => void = () => undefined;

  writeValue(value: string[] | null): void {
    this.value.set(value ?? []);
  }

  registerOnChange(fn: (value: string[]) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  isSelected(option: SelectOption): boolean {
    return this.value().includes(option.value);
  }

  toggle(): void {
    if (this.disabled()) return;

    if (this.open()) {
      this.close();
      return;
    }

    this.panelWidth.set(this.trigger().nativeElement.offsetWidth);
    this.query.set('');
    this.open.set(true);
  }

  focusSearch(): void {
    setTimeout(() => this.search()?.nativeElement.focus());
  }

  close(): void {
    if (!this.open()) return;
    this.open.set(false);
    this.onTouched();
  }

  pick(option: SelectOption): void {
    const value = this.isSelected(option)
      ? this.value().filter((item) => item !== option.value)
      : [...this.value(), option.value];
    this.commit(value);
  }

  clear(): void {
    this.commit([]);
  }

  private commit(value: string[]): void {
    this.value.set(value);
    this.onChange(value);
  }
}
