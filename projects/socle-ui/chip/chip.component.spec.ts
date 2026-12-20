import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ChipComponent } from './chip.component';

describe('ChipComponent', () => {
  function mount(inputs: Record<string, unknown>) {
    TestBed.configureTestingModule({ imports: [ChipComponent] });
    const fixture = TestBed.createComponent(ChipComponent);
    Object.entries({ label: 'Paris', ...inputs }).forEach(([key, value]) =>
      fixture.componentRef.setInput(key, value),
    );
    fixture.detectChanges();
    return fixture;
  }

  it('affiche une etiquette simple sans bouton', () => {
    const element = mount({ count: 3 }).nativeElement as HTMLElement;

    expect(element.querySelector('button')).toBeNull();
    expect(element.textContent).toContain('Paris');
    expect(element.querySelector('.ui-chip-count')?.textContent).toBe('3');
  });

  it('bascule une puce selectionnable', () => {
    const fixture = mount({ selectable: true });
    const button = fixture.nativeElement.querySelector(
      '.chip-main',
    ) as HTMLButtonElement;

    button.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.selected()).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('se retire par la croix nommee ou au clavier', () => {
    const fixture = mount({ removable: true, selectable: true });
    let removed = 0;
    fixture.componentInstance.removed.subscribe(() => removed++);
    const element = fixture.nativeElement as HTMLElement;
    const cross = element.querySelector('.chip-remove') as HTMLButtonElement;

    expect(cross.getAttribute('aria-label')).toBe('Retirer Paris');
    cross.click();
    element
      .querySelector('.chip-main')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' }));

    expect(removed).toBe(2);
  });

  it('ne reagit pas desactivee', () => {
    const fixture = mount({
      removable: true,
      selectable: true,
      disabled: true,
    });
    let removed = 0;
    fixture.componentInstance.removed.subscribe(() => removed++);

    fixture.componentInstance.toggle();
    fixture.componentInstance.remove();

    expect(fixture.componentInstance.selected()).toBe(false);
    expect(removed).toBe(0);
  });
});
