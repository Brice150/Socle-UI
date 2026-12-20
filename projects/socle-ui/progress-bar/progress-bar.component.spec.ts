import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ProgressBarComponent } from './progress-bar.component';

describe('ProgressBarComponent', () => {
  function mount(value: number | null) {
    TestBed.configureTestingModule({ imports: [ProgressBarComponent] });
    const fixture = TestBed.createComponent(ProgressBarComponent);
    fixture.componentRef.setInput('label', 'Envoi');
    fixture.componentRef.setInput('value', value);
    fixture.componentRef.setInput('max', 8);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('expose la valeur et le pourcentage', () => {
    const bar = mount(2).querySelector('[role="progressbar"]') as HTMLElement;

    expect(bar.getAttribute('aria-label')).toBe('Envoi');
    expect(bar.getAttribute('aria-valuenow')).toBe('2');
    expect(bar.getAttribute('aria-valuemax')).toBe('8');
    expect(bar.getAttribute('aria-valuetext')).toBe('25 %');
    expect(
      (bar.querySelector('.ui-progress-bar') as HTMLElement).style.width,
    ).toBe('25%');
  });

  it('passe en indetermine sans valeur', () => {
    const bar = mount(null).querySelector('[role="progressbar"]')!;

    expect(bar.classList).toContain('ui-progress-indeterminate');
    expect(bar.hasAttribute('aria-valuenow')).toBe(false);
    expect(bar.getAttribute('aria-valuetext')).toBe('En cours');
  });
});
