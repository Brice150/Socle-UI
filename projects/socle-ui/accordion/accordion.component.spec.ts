import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { AccordionComponent } from './accordion.component';

describe('AccordionComponent', () => {
  let component: AccordionComponent;
  let fixture: ComponentFixture<AccordionComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(AccordionComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Terminés');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should stay closed by default', () => {
    expect(fixture.nativeElement.querySelector('.accordion-body')).toBeFalsy();
    expect(
      fixture.nativeElement
        .querySelector('.accordion-head')
        .getAttribute('aria-expanded'),
    ).toBe('false');
  });

  it('should open on click', () => {
    fixture.nativeElement.querySelector('.accordion-head').click();
    fixture.detectChanges();

    expect(component.open()).toBe(true);
    expect(fixture.nativeElement.querySelector('.accordion-body')).toBeTruthy();
  });

  it('should paint the icon with the given color', () => {
    fixture.componentRef.setInput('icon', 'bxs-leaf');
    fixture.detectChanges();

    const icon: HTMLElement = fixture.nativeElement.querySelector('.head-icon');

    expect(icon.className).toContain('bxs-leaf');
    expect(icon.style.color).toBe('');

    fixture.componentRef.setInput('iconColor', '#84cc16');
    fixture.detectChanges();

    expect(icon.style.color).toBe('rgb(132, 204, 22)');
  });

  it('should hide the count when not given', () => {
    expect(fixture.nativeElement.querySelector('.ui-chip-count')).toBeFalsy();

    fixture.componentRef.setInput('count', 4);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.ui-chip-count').textContent,
    ).toContain('4');
  });

  it('should keep closed content in the page on demand', () => {
    fixture.componentRef.setInput('keepContent', true);
    fixture.componentRef.setInput('open', false);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.accordion-body').hidden).toBe(
      true,
    );
  });
});
