import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { SegmentedComponent } from './segmented.component';

describe('SegmentedComponent', () => {
  let component: SegmentedComponent;
  let fixture: ComponentFixture<SegmentedComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(SegmentedComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('options', [
      { value: 'jour', label: 'Jour' },
      { value: 'semaine', label: 'Semaine' },
      { value: 'mois', label: 'Mois' },
    ]);
    fixture.componentRef.setInput('value', 'semaine');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should mark a single segment as active', () => {
    const active = fixture.nativeElement.querySelectorAll('.segment.is-active');

    expect(active.length).toBe(1);
    expect(active[0].textContent).toContain('Semaine');
  });

  it('should select a segment on click', () => {
    const segments = fixture.nativeElement.querySelectorAll('.segment');
    segments[2].click();
    fixture.detectChanges();

    expect(component.value()).toBe('mois');
  });

  it('expose un groupe de boutons radio, une seule option atteinte par Tab', () => {
    const radios = fixture.nativeElement.querySelectorAll('[role="radio"]');

    expect(
      fixture.nativeElement.querySelector('[role="radiogroup"]'),
    ).toBeTruthy();
    expect(radios[1].getAttribute('aria-checked')).toBe('true');
    expect([...radios].map((radio: HTMLElement) => radio.tabIndex)).toEqual([
      -1, 0, -1,
    ]);
  });

  it('change d option avec les fleches et boucle aux extremites', () => {
    const press = (key: string): void => {
      fixture.nativeElement
        .querySelector('[tabindex="0"]')
        .dispatchEvent(new KeyboardEvent('keydown', { key }));
      fixture.detectChanges();
    };

    press('ArrowRight');
    expect(component.value()).toBe('mois');

    press('ArrowRight');
    expect(component.value()).toBe('jour');

    press('End');
    expect(component.value()).toBe('mois');
    expect(document.activeElement?.textContent).toContain('Mois');
  });
});
