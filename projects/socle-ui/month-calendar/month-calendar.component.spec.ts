import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { MonthCalendarComponent } from './month-calendar.component';

describe('MonthCalendarComponent', () => {
  let component: MonthCalendarComponent;
  let fixture: ComponentFixture<MonthCalendarComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(MonthCalendarComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('month', new Date(2026, 8, 1));
    fixture.componentRef.setInput('marks', [
      { day: 8, color: '#14b8a6', label: 'Loyer' },
      { day: 8, color: '#8b5cf6', label: 'Spotify' },
    ]);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start the weeks on monday', () => {
    const weeks = component.weeks();

    expect(weeks.length).toBe(6);
    expect(weeks[0][0].key).toBe('2026-08-31');
    expect(weeks[0][0].outside).toBe(true);
    expect(weeks[0][1].label).toBe(1);
  });

  it('should group the marks on their day', () => {
    const day = component
      .weeks()
      .flat()
      .find((cell) => cell.key === '2026-09-08');

    expect(day?.marks.length).toBe(2);
    expect(day?.marks[0].label).toBe('Loyer');
  });

  it('should draw multi-day marks as bars on their lane', () => {
    fixture.componentRef.setInput('marks', [
      { day: 8, color: '#ab47bc', label: 'Salon', bar: 'start', lane: 0 },
      { day: 9, color: '#ab47bc', label: 'Salon', bar: 'end', lane: 0 },
      { day: 9, color: '#26a69a', label: 'Stage', bar: 'start', lane: 1 },
    ]);
    fixture.detectChanges();

    const cell = (key: string) =>
      component
        .weeks()
        .flat()
        .find((item) => item.key === key)!;

    expect(component.laneCount()).toBe(2);
    expect(cell('2026-09-08').marks).toEqual([]);
    expect(cell('2026-09-08').bars.map((bar) => bar?.label ?? null)).toEqual([
      'Salon',
      null,
    ]);
    expect(cell('2026-09-09').bars.map((bar) => bar?.bar)).toEqual([
      'end',
      'start',
    ]);
    expect(fixture.nativeElement.querySelectorAll('.bar').length).toBe(3);
    expect(fixture.nativeElement.querySelectorAll('.bar-gap').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('.dot').length).toBe(0);
  });

  it('should paint a mark as a dot, or as its icon when it has one', () => {
    expect(fixture.nativeElement.querySelectorAll('.dot').length).toBe(2);
    expect(fixture.nativeElement.querySelectorAll('.mark-icon').length).toBe(0);

    fixture.componentRef.setInput('marks', [
      { day: 8, color: '#66bb6a', label: 'Repas', icon: 'bxs-bowl-hot' },
    ]);
    fixture.detectChanges();

    const icon = fixture.nativeElement.querySelector('.mark-icon');

    expect(icon).toBeTruthy();
    expect(icon.classList.contains('bxs-bowl-hot')).toBe(true);
    expect(icon.getAttribute('title')).toBe('Repas');
    expect(fixture.nativeElement.querySelectorAll('.dot').length).toBe(0);
  });

  it('should keep the marks out of the neighbour months', () => {
    const outside = component
      .weeks()
      .flat()
      .filter((cell) => cell.outside);

    expect(outside.every((cell) => cell.marks.length === 0)).toBe(true);
  });

  it('should select any day of the month, marked or not', () => {
    const empty = component
      .weeks()
      .flat()
      .find((cell) => cell.key === '2026-09-03');

    component.select(empty!);

    expect(component.selectedDay()).toBe(3);
  });

  it('should ignore the days of the neighbour months', () => {
    const outside = component
      .weeks()
      .flat()
      .find((cell) => cell.outside);

    component.select(outside!);

    expect(component.selectedDay()).toBeNull();
  });

  it('should move from one month to the next', () => {
    component.nextMonth();
    expect(component.monthLabel()).toContain('octobre');

    component.previousMonth();
    component.previousMonth();
    expect(component.monthLabel()).toContain('août');
  });
});
