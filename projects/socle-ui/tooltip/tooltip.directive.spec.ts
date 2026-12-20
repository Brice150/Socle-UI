import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { TooltipDirective } from './tooltip.directive';

@Component({
  imports: [TooltipDirective],
  template: `<button
    type="button"
    aria-label="Archiver"
    aria-describedby="aide"
    uiTooltip="Déplacer dans les archives"
  >
    A
  </button>`,
})
class Host {}

describe('TooltipDirective', () => {
  function mount() {
    TestBed.configureTestingModule({ imports: [Host] });
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('button') as HTMLButtonElement;
  }

  it('s affiche au focus et se relie a l element', () => {
    const button = mount();

    button.dispatchEvent(new FocusEvent('focusin'));
    const tooltip = document.querySelector('[role="tooltip"]')!;

    expect(tooltip.textContent).toBe('Déplacer dans les archives');
    expect(button.getAttribute('aria-describedby')).toBe(`aide ${tooltip.id}`);

    button.dispatchEvent(new FocusEvent('focusout'));
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    expect(button.getAttribute('aria-describedby')).toBe('aide');
  });

  it('se ferme avec Echap', () => {
    const button = mount();

    button.dispatchEvent(new MouseEvent('mouseenter'));
    expect(document.querySelector('[role="tooltip"]')).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
  });

  it('ne repete pas le nom accessible en description', () => {
    @Component({
      imports: [TooltipDirective],
      template: `<button
        type="button"
        aria-label="Archiver"
        uiTooltip="Archiver"
      >
        A
      </button>`,
    })
    class SameHost {}

    TestBed.configureTestingModule({ imports: [SameHost] });
    const fixture = TestBed.createComponent(SameHost);
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button');

    button.dispatchEvent(new FocusEvent('focusin'));

    expect(document.querySelector('[role="tooltip"]')?.textContent).toBe(
      'Archiver',
    );
    expect(button.hasAttribute('aria-describedby')).toBe(false);
    button.dispatchEvent(new FocusEvent('focusout'));
  });
});
