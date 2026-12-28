import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { DateComponent } from './date.component';

describe('DateComponent', () => {
  let component: DateComponent;
  let fixture: ComponentFixture<DateComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(DateComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Date');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the placeholder without value', () => {
    expect(component.display()).toBe('');
    expect(fixture.nativeElement.querySelector('.is-placeholder')).toBeTruthy();
  });

  it('should take a Date from the form and show it in French', () => {
    component.writeValue(new Date(2026, 8, 9));
    fixture.detectChanges();

    expect(component.value()).toBe('2026-09-09');
    expect(component.display()).toContain('9 septembre 2026');
  });

  it('should take an ISO string from the form', () => {
    component.writeValue('2026-01-31T22:00:00.000Z');

    expect(component.value()).toBe('2026-01-31');
  });

  it('should build six weeks starting on monday', () => {
    component.writeValue('2026-09-09');
    fixture.detectChanges();

    const weeks = component.weeks();

    expect(weeks.length).toBe(6);
    expect(weeks[0].length).toBe(7);
    expect(weeks[0][0].key).toBe('2026-08-31');
    expect(weeks[0][0].outside).toBe(true);
    expect(weeks.flat().find((day) => day.selected)?.key).toBe('2026-09-09');
  });

  it('should push the picked day to the form and close', () => {
    const onChange = vi.fn();
    component.registerOnChange(onChange);
    component.writeValue('2026-09-09');
    component.toggle();
    fixture.detectChanges();

    const days = document.querySelectorAll('.calendar-day');
    expect(days.length).toBe(42);

    component.pick(component.weeks()[2][2]);
    fixture.detectChanges();

    expect(onChange).toHaveBeenCalledWith(component.value());
    expect(component.open()).toBe(false);
  });

  it('should move from one month to the next', () => {
    component.writeValue('2026-09-09');
    component.previousMonth();

    expect(component.monthLabel()).toContain('août');

    component.nextMonth();
    component.nextMonth();

    expect(component.monthLabel()).toContain('octobre');
  });

  it('ouvre les annees depuis le titre puis choisit l annee et le mois', () => {
    const onChange = vi.fn();
    component.registerOnChange(onChange);
    component.writeValue('2026-09-09');
    component.toggle();
    fixture.detectChanges();

    (document.querySelector('.calendar-switch') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(component.view()).toBe('years');
    expect(component.headLabel()).toBe('2016 – 2027');
    expect(component.previousLabel()).toBe('Années précédentes');
    expect(document.querySelectorAll('.calendar-cell')).toHaveLength(12);
    expect(component.years().find((cell) => cell.selected)?.value).toBe(2026);

    component.previous();
    component.previous();
    component.next();
    expect(component.headLabel()).toBe('2004 – 2015');

    component.pickYear(component.years()[10]);
    fixture.detectChanges();

    expect(component.view()).toBe('months');
    expect(component.headLabel()).toBe('2014');
    expect(component.nextLabel()).toBe('Année suivante');
    expect(component.months()[0].label).toContain('janv');

    component.next();
    component.previous();
    component.pickMonth(component.months()[4]);
    fixture.detectChanges();

    expect(component.view()).toBe('days');
    expect(component.monthLabel()).toBe('mai 2014');
    expect(component.previousLabel()).toBe('Mois précédent');

    component.pick(component.weeks()[1][3]);

    expect(onChange).toHaveBeenCalledWith('2014-05-08');
  });

  it('revient aux jours depuis les annees et repart des jours a l ouverture', () => {
    component.writeValue('2026-09-09');
    component.switchView();
    component.switchView();

    expect(component.view()).toBe('days');

    component.switchView();
    component.toggle();

    expect(component.view()).toBe('days');
  });

  it('desactive les annees et les mois hors limites', () => {
    fixture.componentRef.setInput('min', '2020-03-15');
    fixture.componentRef.setInput('max', '2026-09-20');
    component.writeValue('2026-09-09');
    component.switchView();
    fixture.detectChanges();

    const years = component.years();

    expect(years.find((cell) => cell.value === 2019)?.disabled).toBe(true);
    expect(years.find((cell) => cell.value === 2020)?.disabled).toBe(false);
    expect(years.find((cell) => cell.value === 2027)?.disabled).toBe(true);
    expect(years.find((cell) => cell.value === 2027)?.current).toBe(false);

    component.pickYear(years.find((cell) => cell.value === 2027)!);
    expect(component.view()).toBe('years');

    component.pickYear(years.find((cell) => cell.value === 2020)!);
    const months = component.months();

    expect(months[1].disabled).toBe(true);
    expect(months[2].disabled).toBe(false);
    expect(months[2].selected).toBe(false);

    component.pickMonth(months[1]);
    expect(component.view()).toBe('months');
  });

  it('should disable the days out of range', () => {
    fixture.componentRef.setInput('min', '2026-09-05');
    fixture.componentRef.setInput('max', '2026-09-20');
    component.writeValue('2026-09-09');
    fixture.detectChanges();

    const days = component.weeks().flat();

    expect(days.find((day) => day.key === '2026-09-04')?.disabled).toBe(true);
    expect(days.find((day) => day.key === '2026-09-10')?.disabled).toBe(false);
    expect(days.find((day) => day.key === '2026-09-21')?.disabled).toBe(true);
  });

  it('should accept the bounds under the names left free by [formField]', () => {
    fixture.componentRef.setInput('minDate', '2026-09-05');
    fixture.componentRef.setInput('maxDate', '2026-09-20');
    component.writeValue('2026-09-09');
    fixture.detectChanges();

    const days = component.weeks().flat();

    expect(days.find((day) => day.key === '2026-09-04')?.disabled).toBe(true);
    expect(days.find((day) => day.key === '2026-09-21')?.disabled).toBe(true);
  });

  it('should clear the value', () => {
    const onChange = vi.fn();
    component.registerOnChange(onChange);
    component.writeValue('2026-09-09');

    component.clear();

    expect(component.value()).toBe('');
    expect(onChange).toHaveBeenCalledWith('');
  });

  it('should show the error instead of the hint', () => {
    fixture.componentRef.setInput('hint', 'Format JJ/MM/AAAA');
    fixture.componentRef.setInput('error', 'La date est obligatoire');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.ui-hint')).toBeFalsy();
    expect(fixture.nativeElement.querySelector('.ui-error')).toBeTruthy();
  });
});
