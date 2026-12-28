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
import { DateKeyUtility } from '@brice150/socle-ui/utils';

export interface CalendarDay {
  key: string;
  label: number;
  outside: boolean;
  today: boolean;
  selected: boolean;
  disabled: boolean;
}

export type CalendarView = 'days' | 'months' | 'years';

export interface DatePickerCell {
  value: number;
  label: string;
  current: boolean;
  selected: boolean;
  disabled: boolean;
}

const WEEK_DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const YEARS_PER_PAGE = 12;

@Component({
  selector: 'ui-date',
  imports: [OverlayModule],
  templateUrl: './date.component.html',
  styleUrl: './date.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.width]': 'width()' },
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DateComponent),
      multi: true,
    },
  ],
})
export class DateComponent extends UiFormField<string> {
  /** Largeur du champ (« 8rem », « 50% ») ; par défaut, toute la largeur
   * disponible, ou la variable `--ui-control-width`. */
  readonly width = input<string | null>(null);
  readonly label = input<string>();
  /** Masque le libellé à l'écran (il reste lu par les lecteurs d'écran). */
  readonly hideLabel = input(false);
  readonly placeholder = input('Choisir une date');
  readonly min = input<string>();
  readonly max = input<string>();
  /** Mêmes bornes que `min` et `max`, qu'Angular réserve à côté de
   * `[formField]`. */
  readonly minDate = input<string>();
  readonly maxDate = input<string>();
  readonly value = model<string>('');

  readonly panelId = `${this.fieldId}-panel`;
  readonly weekDays = WEEK_DAYS;
  readonly open = signal(false);
  readonly panelWidth = signal(0);
  readonly viewDate = signal(new Date());
  readonly view = signal<CalendarView>('days');

  private readonly trigger =
    viewChild.required<ElementRef<HTMLElement>>('trigger');

  private readonly lower = computed(() => this.minDate() ?? this.min());
  private readonly upper = computed(() => this.maxDate() ?? this.max());

  readonly display = computed(() => {
    const value = this.value();

    if (!value) {
      return '';
    }

    const date = this.fromKey(value);

    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  });

  readonly monthLabel = computed(() =>
    this.viewDate().toLocaleDateString('fr-FR', {
      month: 'long',
      year: 'numeric',
    }),
  );

  readonly yearsStart = computed(
    () =>
      Math.floor(this.viewDate().getFullYear() / YEARS_PER_PAGE) *
      YEARS_PER_PAGE,
  );

  readonly headLabel = computed(() => {
    switch (this.view()) {
      case 'years':
        return `${this.yearsStart()} – ${this.yearsStart() + YEARS_PER_PAGE - 1}`;
      case 'months':
        return String(this.viewDate().getFullYear());
      default:
        return this.monthLabel();
    }
  });

  readonly previousLabel = computed(() => this.navigationLabel('précédent'));
  readonly nextLabel = computed(() => this.navigationLabel('suivant'));

  readonly months = computed<DatePickerCell[]>(() => {
    const year = this.viewDate().getFullYear();
    const selected = this.value();
    const today = DateKeyUtility.today();

    return Array.from({ length: 12 }, (unused, month) => {
      const first = DateKeyUtility.of(new Date(year, month, 1));
      const last = DateKeyUtility.of(new Date(year, month + 1, 0));

      return {
        value: month,
        label: new Date(year, month, 1).toLocaleDateString('fr-FR', {
          month: 'short',
        }),
        current: today.slice(0, 7) === first.slice(0, 7),
        selected: !!selected && selected.slice(0, 7) === first.slice(0, 7),
        disabled: this.outOfRange(first, last),
      };
    });
  });

  readonly years = computed<DatePickerCell[]>(() => {
    const start = this.yearsStart();
    const selected = this.value();
    const today = DateKeyUtility.today();

    return Array.from({ length: YEARS_PER_PAGE }, (unused, index) => {
      const year = start + index;

      return {
        value: year,
        label: String(year),
        current: today.startsWith(`${year}-`),
        selected: !!selected && selected.startsWith(`${year}-`),
        disabled: this.outOfRange(`${year}-01-01`, `${year}-12-31`),
      };
    });
  });

  readonly weeks = computed<CalendarDay[][]>(() => {
    const view = this.viewDate();
    const first = new Date(view.getFullYear(), view.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const start = new Date(first);
    start.setDate(first.getDate() - offset);

    const today = DateKeyUtility.today();
    const selected = this.value();
    const min = this.lower();
    const max = this.upper();

    return Array.from({ length: 6 }, (unusedWeek, week) =>
      Array.from({ length: 7 }, (unusedDay, day) => {
        const date = new Date(start);
        date.setDate(start.getDate() + week * 7 + day);
        const key = DateKeyUtility.of(date);

        return {
          key,
          label: date.getDate(),
          outside: date.getMonth() !== view.getMonth(),
          today: key === today,
          selected: key === selected,
          disabled: (!!min && key < min) || (!!max && key > max),
        };
      }),
    );
  });

  writeValue(value: string | Date | null): void {
    this.value.set(this.toKey(value));
    this.syncView();
  }

  toggle(): void {
    if (this.isDisabled()) {
      return;
    }

    if (this.open()) {
      this.close();
      return;
    }

    this.syncView();
    this.view.set('days');
    this.panelWidth.set(this.trigger().nativeElement.offsetWidth);
    this.open.set(true);
  }

  close(): void {
    this.open.set(false);
    this.onTouched();
  }

  previousMonth(): void {
    this.shiftMonth(-1);
  }

  nextMonth(): void {
    this.shiftMonth(1);
  }

  previous(): void {
    this.shift(-1);
  }

  next(): void {
    this.shift(1);
  }

  switchView(): void {
    this.view.set(this.view() === 'years' ? 'days' : 'years');
  }

  pickYear(cell: DatePickerCell): void {
    if (cell.disabled) {
      return;
    }

    this.viewDate.set(new Date(cell.value, this.viewDate().getMonth(), 1));
    this.view.set('months');
  }

  pickMonth(cell: DatePickerCell): void {
    if (cell.disabled) {
      return;
    }

    this.viewDate.set(new Date(this.viewDate().getFullYear(), cell.value, 1));
    this.view.set('days');
  }

  pick(day: CalendarDay): void {
    if (day.disabled) {
      return;
    }

    this.value.set(day.key);
    this.onChange(day.key);
    this.close();
    this.trigger().nativeElement.focus();
  }

  pickToday(): void {
    this.pick({
      key: DateKeyUtility.today(),
      label: 0,
      outside: false,
      today: true,
      selected: false,
      disabled: false,
    });
  }

  clear(): void {
    this.value.set('');
    this.onChange('');
    this.close();
  }

  private shift(delta: number): void {
    const view = this.view();

    if (view === 'days') {
      this.shiftMonth(delta);
      return;
    }

    const step = view === 'years' ? YEARS_PER_PAGE : 1;
    const date = this.viewDate();
    this.viewDate.set(
      new Date(date.getFullYear() + delta * step, date.getMonth(), 1),
    );
  }

  private navigationLabel(direction: string): string {
    switch (this.view()) {
      case 'years':
        return `Années ${direction}es`;
      case 'months':
        return `Année ${direction}e`;
      default:
        return `Mois ${direction}`;
    }
  }

  private outOfRange(first: string, last: string): boolean {
    const min = this.lower();
    const max = this.upper();

    return (!!min && last < min) || (!!max && first > max);
  }

  private shiftMonth(delta: number): void {
    const view = this.viewDate();
    this.viewDate.set(new Date(view.getFullYear(), view.getMonth() + delta, 1));
  }

  private syncView(): void {
    const value = this.value();
    this.viewDate.set(value ? this.fromKey(value) : new Date());
  }

  private fromKey(key: string): Date {
    const [year, month, day] = key.split('-').map(Number);
    return new Date(year, (month || 1) - 1, day || 1);
  }

  private toKey(value: string | Date | null): string {
    if (!value) {
      return '';
    }

    return value instanceof Date
      ? DateKeyUtility.of(value)
      : value.slice(0, 10);
  }
}
