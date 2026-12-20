import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  model,
} from '@angular/core';
import { DateKeyUtility } from '@brice150/socle-ui/utils';

export type CalendarBarPart = 'start' | 'middle' | 'end';

export interface CalendarMark {
  day: number;
  color: string;
  label?: string;
  icon?: string;
  bar?: CalendarBarPart;
  lane?: number;
}

export interface CalendarCell {
  key: string;
  label: number;
  outside: boolean;
  today: boolean;
  marks: CalendarMark[];
  bars: (CalendarMark | null)[];
}

const WEEK_DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const MAX_BAR_LANES = 3;

@Component({
  selector: 'ui-month-calendar',
  imports: [],
  templateUrl: './month-calendar.component.html',
  styleUrl: './month-calendar.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MonthCalendarComponent {
  readonly marks = input<CalendarMark[]>([]);
  readonly month = model(new Date());
  readonly selectedDay = model<number | null>(null);

  readonly weekDays = WEEK_DAYS;

  readonly monthLabel = computed(() =>
    this.month().toLocaleDateString('fr-FR', {
      month: 'long',
      year: 'numeric',
    }),
  );

  readonly weeks = computed<CalendarCell[][]>(() => {
    const view = this.month();
    const first = new Date(view.getFullYear(), view.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const start = new Date(first);
    start.setDate(first.getDate() - offset);

    const today = DateKeyUtility.today();
    const marksByDay = new Map<number, CalendarMark[]>();
    const barsByDay = new Map<number, (CalendarMark | null)[]>();
    const laneCount = this.laneCount();

    this.marks().forEach((mark) => {
      if (mark.bar) {
        const lane = mark.lane ?? 0;
        if (lane >= laneCount) {
          return;
        }
        const bars =
          barsByDay.get(mark.day) ??
          Array.from<CalendarMark | null>({ length: laneCount }).fill(null);
        bars[lane] = mark;
        barsByDay.set(mark.day, bars);
        return;
      }

      const day = marksByDay.get(mark.day) ?? [];
      day.push(mark);
      marksByDay.set(mark.day, day);
    });

    return Array.from({ length: 6 }, (unusedWeek, week) =>
      Array.from({ length: 7 }, (unusedDay, day) => {
        const date = new Date(start);
        date.setDate(start.getDate() + week * 7 + day);
        const outside = date.getMonth() !== view.getMonth();

        return {
          key: DateKeyUtility.of(date),
          label: date.getDate(),
          outside,
          today: DateKeyUtility.of(date) === today,
          marks: outside ? [] : (marksByDay.get(date.getDate()) ?? []),
          bars: outside ? [] : (barsByDay.get(date.getDate()) ?? []),
        };
      }),
    );
  });

  readonly laneCount = computed(() =>
    Math.min(
      MAX_BAR_LANES,
      this.marks().reduce(
        (count, mark) =>
          mark.bar ? Math.max(count, (mark.lane ?? 0) + 1) : count,
        0,
      ),
    ),
  );

  select(cell: CalendarCell): void {
    if (cell.outside) {
      return;
    }

    this.selectedDay.set(this.selectedDay() === cell.label ? null : cell.label);
  }

  previousMonth(): void {
    this.shiftMonth(-1);
  }

  nextMonth(): void {
    this.shiftMonth(1);
  }

  private shiftMonth(delta: number): void {
    const view = this.month();
    this.selectedDay.set(null);
    this.month.set(new Date(view.getFullYear(), view.getMonth() + delta, 1));
  }
}
