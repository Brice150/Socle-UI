import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  model,
} from '@angular/core';

export interface SegmentedOption {
  value: string;
  label: string;
  icon?: string;
}

@Component({
  selector: 'ui-segmented',
  imports: [],
  templateUrl: './segmented.component.html',
  styleUrl: './segmented.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-block]': 'block()' },
})
export class SegmentedComponent {
  readonly options = input.required<SegmentedOption[]>();
  readonly value = model<string>('');
  readonly block = input(false);
  readonly disabled = input(false);
  /** Nom du groupe pour les lecteurs d'écran (« Période », « Affichage »…). */
  readonly label = input('');

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Seule l'option choisie (ou la première) est atteinte par Tab. */
  readonly focusIndex = computed(() =>
    Math.max(
      0,
      this.options().findIndex((option) => option.value === this.value()),
    ),
  );

  select(option: SegmentedOption): void {
    this.value.set(option.value);
  }

  /** Flèches, Début et Fin déplacent la sélection (motif ARIA « radio »). */
  onKeydown(event: KeyboardEvent): void {
    const options = this.options();
    const last = options.length - 1;
    const current = this.focusIndex();
    const next =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? current === last
          ? 0
          : current + 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? current === 0
            ? last
            : current - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : -1;

    if (next < 0 || !options[next]) {
      return;
    }

    event.preventDefault();
    this.select(options[next]);
    const radios =
      this.host.nativeElement.querySelectorAll<HTMLElement>('[role="radio"]');
    radios[next]?.focus();
  }
}
