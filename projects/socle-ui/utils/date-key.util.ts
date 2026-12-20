/** Toute valeur datée, y compris un horodatage qui sait se convertir
 * (`Timestamp` de Firestore) sans que la bibliothèque en dépende. */
export type DateKeyInput = Date | string | number | { toDate(): Date };

function toDate(value: DateKeyInput): Date {
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? new Date() : value;
  }

  if (typeof value === 'object' && value && 'toDate' in value) {
    try {
      return value.toDate();
    } catch {
      return new Date();
    }
  }

  const parsed = new Date(value);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
}

export class DateKeyUtility {
  static of(date: DateKeyInput): string {
    const parsed = toDate(date);
    const year = parsed.getFullYear();
    const month = `${parsed.getMonth() + 1}`.padStart(2, '0');
    const day = `${parsed.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  static today(): string {
    return DateKeyUtility.of(new Date());
  }

  static daysBetween(from: string, to: string): number {
    return Math.round(
      (DateKeyUtility.utc(to) - DateKeyUtility.utc(from)) / 86400000,
    );
  }

  static addDays(key: string, days: number): string {
    const date = new Date(DateKeyUtility.utc(key));
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
  }

  static addMonths(key: string, months: number): string {
    const [year, month, day] = key.split('-').map(Number);
    const target = new Date(Date.UTC(year, month - 1 + months, 1));
    const lastDay = new Date(
      Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0),
    ).getUTCDate();
    target.setUTCDate(Math.min(day, lastDay));
    return target.toISOString().slice(0, 10);
  }

  static monthsBetween(from: string, to: string): number {
    const [fromYear, fromMonth, fromDay] = from.split('-').map(Number);
    const [toYear, toMonth, toDay] = to.split('-').map(Number);
    return (
      (toYear - fromYear) * 12 +
      (toMonth - fromMonth) -
      (toDay < fromDay ? 1 : 0)
    );
  }

  static isoWeekday(key: string): number {
    const day = new Date(DateKeyUtility.utc(key)).getUTCDay();
    return day === 0 ? 7 : day;
  }

  static format(key: string): string {
    const [year, month, day] = key.split('-');
    return `${day}/${month}/${year}`;
  }

  private static utc(key: string): number {
    const [year, month, day] = key.split('-').map(Number);
    return Date.UTC(year, month - 1, day);
  }
}
