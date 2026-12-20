import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { TimeFieldComponent } from './time-field.component';

describe('TimeFieldComponent', () => {
  let component: TimeFieldComponent;
  let fixture: ComponentFixture<TimeFieldComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(TimeFieldComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('label', 'Heure');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show the placeholder without value', () => {
    expect(fixture.nativeElement.querySelector('.is-placeholder')).toBeTruthy();
  });

  it('should pad what the form gives it', () => {
    component.writeValue('9:5');

    expect(component.value()).toBe('09:05');
    expect(component.selectedHour()).toBe('09');
    expect(component.selectedMinute()).toBe('05');
  });

  it('should ignore an unusable value', () => {
    component.writeValue('plus tard');

    expect(component.value()).toBe('');
  });

  it('should build the minutes from the step', () => {
    fixture.componentRef.setInput('minuteStep', 15);

    expect(component.minutes()).toEqual(['00', '15', '30', '45']);
  });

  it('should keep a minute that is off the step', () => {
    fixture.componentRef.setInput('minuteStep', 15);
    component.writeValue('08:37');

    expect(component.minutes()).toEqual(['00', '15', '30', '37', '45']);
  });

  it('should keep the panel open on the hour and close it on the minute', () => {
    const onChange = vi.fn();
    component.registerOnChange(onChange);
    component.toggle();
    fixture.detectChanges();

    expect(document.querySelectorAll('.time-option').length).toBe(24 + 12);

    component.pickHour('18');
    fixture.detectChanges();

    expect(component.value()).toBe('18:00');
    expect(component.open()).toBe(true);

    component.pickMinute('30');

    expect(component.value()).toBe('18:30');
    expect(onChange).toHaveBeenCalledWith('18:30');
    expect(component.open()).toBe(false);
  });

  it('should round the current time on the step', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 8, 9, 14, 33));
    fixture.componentRef.setInput('minuteStep', 15);

    component.pickNow();

    expect(component.value()).toBe('14:30');
    vi.useRealTimers();
  });

  it('should clear the value', () => {
    const onChange = vi.fn();
    component.registerOnChange(onChange);
    component.writeValue('18:30');

    component.clear();

    expect(component.value()).toBe('');
    expect(onChange).toHaveBeenCalledWith('');
  });

  it('should add a seconds column when asked', () => {
    fixture.componentRef.setInput('withSeconds', true);
    fixture.componentRef.setInput('secondStep', 15);
    component.writeValue('18:30:45');
    fixture.detectChanges();

    expect(component.value()).toBe('18:30:45');
    expect(component.selectedSecond()).toBe('45');
    expect(component.seconds()).toEqual(['00', '15', '30', '45']);
  });

  it('should keep the panel open on the minute when seconds are shown', () => {
    fixture.componentRef.setInput('withSeconds', true);
    component.writeValue('18:00:00');
    component.toggle();
    fixture.detectChanges();

    component.pickMinute('30');

    expect(component.value()).toBe('18:30:00');
    expect(component.open()).toBe(true);

    component.pickSecond('15');

    expect(component.value()).toBe('18:30:15');
    expect(component.open()).toBe(false);
  });

  it('should drop the seconds it is not asked for', () => {
    component.writeValue('18:30:45');

    expect(component.value()).toBe('18:30');
  });

  it('should show the error instead of the hint', () => {
    fixture.componentRef.setInput('hint', 'Format HH:MM');
    fixture.componentRef.setInput('error', "L'heure est obligatoire");
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.ui-hint')).toBeFalsy();
    expect(fixture.nativeElement.querySelector('.ui-error')).toBeTruthy();
  });
});
