import { DateKeyUtility } from './date-key.util';

/** Une famille d'actions datées : séances faites, repas faits… */
export interface ActivitySource {
  key: string;
  label: string;
  icon: string;
  /** Clés de jour (AAAA-MM-JJ), une par action. */
  keys: string[];
}

export interface ActivityDay {
  key: string;
  count: number;
  /** Intensité de 0 (rien) à 4 (journée la plus chargée). */
  level: number;
  label: string;
  future: boolean;
}

export interface ActivityYear {
  year: number;
  /** Colonnes de semaines, lundi en tête ; null hors de l'année. */
  weeks: (ActivityDay | null)[][];
  months: { label: string; column: number }[];
  activeDays: number;
  total: number;
  currentStreak: number;
  bestStreak: number;
  busiest: { label: string; count: number } | null;
  bySource: { key: string; label: string; icon: string; count: number }[];
}

const LEVELS = 4;
const MONTHS = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
];

export class ActivityUtility {
  static year(
    sources: ActivitySource[],
    year: number,
    today: Date = new Date(),
  ): ActivityYear {
    const todayKey = DateKeyUtility.of(today);
    const prefix = `${year}-`;
    const counts = new Map<string, number>();
    const bySource = sources
      .map((source) => {
        const keys = source.keys.filter(
          (key) => key.startsWith(prefix) && key <= todayKey,
        );
        keys.forEach((key) => counts.set(key, (counts.get(key) ?? 0) + 1));
        return {
          key: source.key,
          label: source.label,
          icon: source.icon,
          count: keys.length,
        };
      })
      .filter((source) => source.count)
      .sort((a, b) => b.count - a.count);

    const max = Math.max(0, ...counts.values());
    const weeks: (ActivityDay | null)[][] = [];
    const months: { label: string; column: number }[] = [];
    const first = new Date(year, 0, 1);
    const offset = (first.getDay() + 6) % 7;
    let column: (ActivityDay | null)[] = Array(offset).fill(null);

    for (
      let date = first;
      date.getFullYear() === year;
      date = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
    ) {
      const key = DateKeyUtility.of(date);
      const count = counts.get(key) ?? 0;

      if (date.getDate() === 1) {
        months.push({
          label: MONTHS[date.getMonth()],
          column: weeks.length,
        });
      }

      column.push({
        key,
        count,
        level:
          count && max ? Math.max(1, Math.ceil((count / max) * LEVELS)) : 0,
        label: ActivityUtility.dayLabel(date, count),
        future: key > todayKey,
      });

      if (column.length === 7) {
        weeks.push(column);
        column = [];
      }
    }

    if (column.length) {
      weeks.push([...column, ...Array(7 - column.length).fill(null)]);
    }

    const active = [...counts.keys()].sort();
    const busiestKey = [...counts.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
    )[0];

    return {
      year,
      weeks,
      months,
      activeDays: active.length,
      total: [...counts.values()].reduce((total, count) => total + count, 0),
      currentStreak: ActivityUtility.currentStreak(active, todayKey),
      bestStreak: ActivityUtility.bestStreak(active),
      busiest: busiestKey
        ? {
            label: ActivityUtility.shortDate(busiestKey[0]),
            count: busiestKey[1],
          }
        : null,
      bySource,
    };
  }

  /** Jours actifs d'affilée jusqu'à aujourd'hui, ou hier si rien encore aujourd'hui. */
  static currentStreak(sortedKeys: string[], todayKey: string): number {
    const days = new Set(sortedKeys);
    let cursor = todayKey;

    if (!days.has(cursor)) {
      cursor = DateKeyUtility.addDays(cursor, -1);
    }

    let streak = 0;
    while (days.has(cursor)) {
      streak++;
      cursor = DateKeyUtility.addDays(cursor, -1);
    }
    return streak;
  }

  static bestStreak(sortedKeys: string[]): number {
    let best = 0;
    let current = 0;

    sortedKeys.forEach((key, index) => {
      current =
        index && DateKeyUtility.daysBetween(sortedKeys[index - 1], key) === 1
          ? current + 1
          : 1;
      best = Math.max(best, current);
    });

    return best;
  }

  private static shortDate(key: string): string {
    const [, month, day] = key.split('-').map(Number);
    return `${day} ${MONTHS[month - 1]}`;
  }

  private static dayLabel(date: Date, count: number): string {
    const day = `${date.getDate()} ${MONTHS[date.getMonth()]}`;
    if (!count) {
      return `${day} : aucune activité`;
    }
    return `${day} : ${count} activité${count > 1 ? 's' : ''}`;
  }
}
