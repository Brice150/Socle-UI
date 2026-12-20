import { afterEach, describe, expect, it, vi } from 'vitest';
import { DateKeyUtility } from './date-key.util';

describe('DateKeyUtility', () => {
  afterEach(() => vi.useRealTimers());

  it('ecrit la cle du jour en heure locale', () => {
    expect(DateKeyUtility.of(new Date(2026, 8, 6, 23, 30))).toBe('2026-09-06');
  });

  it('complete le mois et le jour a deux chiffres', () => {
    expect(DateKeyUtility.of(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('accepte une date ecrite ou un horodatage', () => {
    const date = new Date(2026, 8, 6, 12);

    expect(DateKeyUtility.of(date.getTime())).toBe('2026-09-06');
    expect(DateKeyUtility.of('2026-09-06T12:00:00')).toBe('2026-09-06');
  });

  it('donne la cle du jour courant', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 8, 6, 8));

    expect(DateKeyUtility.today()).toBe('2026-09-06');
  });

  it('compte les jours entre deux cles sans souci d heure d ete', () => {
    expect(DateKeyUtility.daysBetween('2026-03-28', '2026-03-30')).toBe(2);
    expect(DateKeyUtility.daysBetween('2026-03-30', '2026-03-28')).toBe(-2);
  });

  it('ajoute des jours en changeant de mois', () => {
    expect(DateKeyUtility.addDays('2026-01-30', 3)).toBe('2026-02-02');
    expect(DateKeyUtility.addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('numerote les jours du lundi 1 au dimanche 7', () => {
    expect(DateKeyUtility.isoWeekday('2026-09-14')).toBe(1);
    expect(DateKeyUtility.isoWeekday('2026-09-20')).toBe(7);
  });

  it('ajoute des mois sans deborder sur le mois suivant', () => {
    expect(DateKeyUtility.addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(DateKeyUtility.addMonths('2026-09-15', 240)).toBe('2046-09-15');
    expect(DateKeyUtility.addMonths('2026-11-10', 3)).toBe('2027-02-10');
  });

  it('compte les mois entiers entre deux cles', () => {
    expect(DateKeyUtility.monthsBetween('2026-09-15', '2046-09-15')).toBe(240);
    expect(DateKeyUtility.monthsBetween('2026-09-15', '2027-03-14')).toBe(5);
  });

  it('affiche une cle au format francais', () => {
    expect(DateKeyUtility.format('2026-09-06')).toBe('06/09/2026');
  });
});
