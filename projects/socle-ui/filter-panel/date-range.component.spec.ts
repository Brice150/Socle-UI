import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { DateRangeComponent } from './date-range.component';

describe('DateRangeComponent', () => {
  let fixture: ComponentFixture<DateRangeComponent>;

  async function mount(
    from: string,
    to: string,
    label = '',
  ): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [DateRangeComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DateRangeComponent);
    fixture.componentRef.setInput('from', from);
    fixture.componentRef.setInput('to', to);
    fixture.componentRef.setInput('label', label);
    fixture.detectChanges();

    return fixture.nativeElement as HTMLElement;
  }

  it('n affiche pas le bouton d effacement sans date', async () => {
    const element = await mount('', '');

    expect(element.querySelectorAll('ui-date-field')).toHaveLength(2);
    expect(element.querySelector('.clear')).toBeNull();
  });

  it('efface les deux dates', async () => {
    const element = await mount('2026-01-01', '2026-01-31', 'Prévue entre');
    const button = element.querySelector<HTMLButtonElement>('.clear')!;

    expect(button.getAttribute('aria-label')).toBe(
      'Effacer les dates : Prévue entre',
    );
    button.click();

    expect(fixture.componentInstance.from()).toBe('');
    expect(fixture.componentInstance.to()).toBe('');
  });

  it('reprend une date choisie dans chaque champ', async () => {
    const element = await mount('', '');
    const fields = element.querySelectorAll('ui-date-field');
    expect(fields).toHaveLength(2);

    fixture.componentInstance.from.set('2026-03-01');
    fixture.componentInstance.to.set('2026-03-10');
    fixture.detectChanges();

    expect(element.querySelector('.clear')?.getAttribute('aria-label')).toBe(
      'Effacer les dates',
    );
  });

  it('dit si une date tombe dans la plage', () => {
    const range = { from: '2026-01-10', to: '2026-01-20' };

    expect(DateRangeComponent.includes({ from: '', to: '' }, null)).toBe(true);
    expect(DateRangeComponent.includes(range, null)).toBe(false);
    expect(DateRangeComponent.includes(range, '2026-01-15')).toBe(true);
    expect(DateRangeComponent.includes(range, '2026-01-05')).toBe(false);
    expect(DateRangeComponent.includes(range, '2026-01-25')).toBe(false);
    expect(
      DateRangeComponent.includes({ from: '', to: '2026-01-20' }, '2025-01-01'),
    ).toBe(true);
    expect(DateRangeComponent.isActive(range)).toBe(true);
    expect(DateRangeComponent.isActive({ from: '', to: '' })).toBe(false);
  });

  it('decrit la plage en francais', () => {
    expect(
      DateRangeComponent.label({ from: '2026-01-10', to: '2026-01-20' }),
    ).toBe('Du 10/01/2026 au 20/01/2026');
    expect(DateRangeComponent.label({ from: '2026-01-10', to: '' })).toBe(
      'À partir du 10/01/2026',
    );
    expect(DateRangeComponent.label({ from: '', to: '2026-01-20' })).toBe(
      'Jusqu’au 20/01/2026',
    );
  });
});
