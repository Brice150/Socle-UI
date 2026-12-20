import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { FilterResetComponent } from './filter-reset.component';

describe('FilterResetComponent', () => {
  let fixture: ComponentFixture<FilterResetComponent>;

  async function mount(count: number): Promise<HTMLElement> {
    await TestBed.configureTestingModule({
      imports: [FilterResetComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(FilterResetComponent);
    fixture.componentRef.setInput('count', count);
    fixture.detectChanges();

    return fixture.nativeElement as HTMLElement;
  }

  it('reste masque sans filtre actif', async () => {
    const element = await mount(0);

    expect(element.querySelector('button')).toBeNull();
  });

  it('affiche le nombre de filtres actifs et emet au clic', async () => {
    const element = await mount(2);
    let emitted = 0;
    fixture.componentInstance.cleared.subscribe(() => emitted++);

    const button = element.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe(
      'Réinitialiser 2 filtres actifs',
    );
    expect(button.textContent).toContain('2');

    button.click();
    expect(emitted).toBe(1);
  });

  it('accorde le libelle au singulier', async () => {
    const element = await mount(1);

    expect(element.querySelector('button')?.getAttribute('aria-label')).toBe(
      'Réinitialiser 1 filtre actif',
    );
  });
});
