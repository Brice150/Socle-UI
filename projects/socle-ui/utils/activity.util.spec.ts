import { describe, expect, it } from 'vitest';
import { ActivityUtility } from './activity.util';

const TODAY = new Date(2026, 0, 10);

describe('ActivityUtility', () => {
  const year = ActivityUtility.year(
    [
      {
        key: 'sessions',
        label: 'séances',
        icon: 'bx-dumbbell',
        keys: ['2026-01-08', '2026-01-09', '2026-01-09', '2025-12-31'],
      },
      {
        key: 'meals',
        label: 'repas',
        icon: 'bxs-bowl-hot',
        keys: ['2026-01-10', '2026-01-02', '2026-02-01'],
      },
      { key: 'vide', label: 'vide', icon: 'bx', keys: [] },
    ],
    2026,
    TODAY,
  );
  const days = year.weeks.flat().filter((day) => !!day);

  it('pose l annee en semaines commencant le lundi', () => {
    expect(year.weeks[0].slice(0, 3)).toEqual([null, null, null]);
    expect(year.weeks[0][3]?.key).toBe('2026-01-01');
    expect(year.weeks.every((week) => week.length === 7)).toBe(true);
    expect(days).toHaveLength(365);
    expect(year.months).toHaveLength(12);
    expect(year.months[0]).toEqual({ label: 'janv.', column: 0 });
  });

  it('compte les jours actifs sans le futur ni les autres annees', () => {
    expect(year.activeDays).toBe(4);
    expect(year.total).toBe(5);
    expect(year.bySource.map((source) => [source.key, source.count])).toEqual([
      ['sessions', 3],
      ['meals', 2],
    ]);
    expect(year.busiest).toEqual({ label: '9 janv.', count: 2 });
  });

  it('gradue l intensite et marque les jours a venir', () => {
    const day = (key: string) => days.find((item) => item!.key === key)!;

    expect(day('2026-01-09').level).toBe(4);
    expect(day('2026-01-08').level).toBe(2);
    expect(day('2026-01-03').level).toBe(0);
    expect(day('2026-01-03').label).toBe('3 janv. : aucune activité');
    expect(day('2026-01-09').label).toBe('9 janv. : 2 activités');
    expect(day('2026-01-08').label).toBe('8 janv. : 1 activité');
    expect(day('2026-02-01').future).toBe(true);
  });

  it('suit la serie en cours et la meilleure serie', () => {
    expect(year.currentStreak).toBe(3);
    expect(year.bestStreak).toBe(3);
    expect(
      ActivityUtility.currentStreak(['2026-01-08', '2026-01-09'], '2026-01-10'),
    ).toBe(2);
    expect(ActivityUtility.currentStreak(['2026-01-05'], '2026-01-10')).toBe(0);
    expect(ActivityUtility.bestStreak([])).toBe(0);
  });

  it('reste vide sans activite', () => {
    const quiet = ActivityUtility.year([], 2025, TODAY);

    expect(quiet.activeDays).toBe(0);
    expect(quiet.busiest).toBeNull();
    expect(quiet.weeks.flat().every((day) => !day || day.level === 0)).toBe(
      true,
    );
  });
});
