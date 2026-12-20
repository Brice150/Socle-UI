import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { ProgressRingComponent } from './progress-ring.component';

describe('ProgressRingComponent', () => {
  let component: ProgressRingComponent;
  let fixture: ComponentFixture<ProgressRingComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(ProgressRingComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('ratio', 0.5);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should leave half of the circumference uncovered', () => {
    expect(component.percent()).toBe(50);
    expect(component.offset()).toBeCloseTo(component.circumference() / 2, 5);
  });

  it('should clamp out of range ratios', () => {
    fixture.componentRef.setInput('ratio', 2);
    fixture.detectChanges();
    expect(component.percent()).toBe(100);

    fixture.componentRef.setInput('ratio', -1);
    fixture.detectChanges();
    expect(component.percent()).toBe(0);
  });

  it('should follow the tone', () => {
    fixture.componentRef.setInput('tone', 'success');
    fixture.detectChanges();

    expect(component.toneColor()).toBe('var(--success)');
    expect(
      fixture.nativeElement.querySelector('.value').getAttribute('stroke'),
    ).toBe('var(--success)');
  });

  it('should let an explicit color win over the tone', () => {
    fixture.componentRef.setInput('tone', 'success');
    fixture.componentRef.setInput('color', '#ab47bc');
    fixture.detectChanges();

    expect(component.toneColor()).toBe('#ab47bc');
    expect(
      fixture.nativeElement.querySelector('.value').getAttribute('stroke'),
    ).toBe('#ab47bc');
  });
});
