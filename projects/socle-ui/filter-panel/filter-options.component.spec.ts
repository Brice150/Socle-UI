import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { FilterOptionsComponent } from './filter-options.component';

describe('FilterOptionsComponent', () => {
  let fixture: ComponentFixture<FilterOptionsComponent>;

  async function mount(values: string[]): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [FilterOptionsComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(FilterOptionsComponent);
    fixture.componentRef.setInput('chips', [
      { value: 'a', label: 'A', icon: 'bx-star', color: 'red' },
      { value: 'b', label: 'B', color: 'blue', count: 3 },
      { value: 'c', label: 'C' },
    ]);
    fixture.componentRef.setInput('values', values);
    fixture.detectChanges();

    return fixture.nativeElement as HTMLElement;
  }

  it('affiche icone, pastille et compteur', async () => {
    const element = await mount(['a']);
    const buttons = element.querySelectorAll('button');

    expect(buttons).toHaveLength(3);
    expect(buttons[0].classList).toContain('is-active');
    expect(buttons[0].querySelector('i')?.getAttribute('style') ?? '').toBe('');
    expect(buttons[1].querySelector('.ui-dot')).not.toBeNull();
    expect(buttons[1].querySelector('.ui-chip-count')?.textContent).toBe('3');
    expect(buttons[2].getAttribute('aria-pressed')).toBe('false');
  });

  it('coche et decoche une valeur', async () => {
    const element = await mount(['a']);
    const buttons = element.querySelectorAll('button');

    buttons[1].click();
    expect(fixture.componentInstance.values()).toEqual(['a', 'b']);

    buttons[0].click();
    expect(fixture.componentInstance.values()).toEqual(['b']);
  });
});
