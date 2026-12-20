import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { StepperComponent } from './stepper.component';

describe('StepperComponent', () => {
  function mount(navigable = false) {
    TestBed.configureTestingModule({ imports: [StepperComponent] });
    const fixture = TestBed.createComponent(StepperComponent);
    fixture.componentRef.setInput('steps', [
      { label: 'Compte' },
      { label: 'Adresse', hint: 'Livraison' },
      { label: 'Paiement' },
    ]);
    fixture.componentRef.setInput('current', 1);
    fixture.componentRef.setInput('navigable', navigable);
    fixture.detectChanges();
    return fixture;
  }

  it('marque l etape en cours et les etapes terminees', () => {
    const element = mount().nativeElement as HTMLElement;
    const steps = element.querySelectorAll('li');

    expect(element.querySelector('nav')?.getAttribute('aria-label')).toBe(
      'Étapes',
    );
    expect(steps[1].getAttribute('aria-current')).toBe('step');
    expect(steps[0].textContent).toContain('(terminée)');
    expect(steps[2].classList).toContain('is-todo');
    expect(element.querySelector('button')).toBeNull();
  });

  it('permet de revenir a une etape franchie', () => {
    const fixture = mount(true);
    const selected = vi.fn();
    fixture.componentInstance.stepSelected.subscribe(selected);
    const buttons = fixture.nativeElement.querySelectorAll('button');

    expect(buttons).toHaveLength(1);
    buttons[0].click();
    expect(selected).toHaveBeenCalledWith(0);
  });
});
