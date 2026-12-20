import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { FilterToggleComponent } from './filter-toggle.component';

describe('FilterToggleComponent', () => {
  it('bascule la case au clic', async () => {
    await TestBed.configureTestingModule({
      imports: [FilterToggleComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(FilterToggleComponent);
    fixture.componentRef.setInput('label', 'Seulement les miens');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const input = element.querySelector('input') as HTMLInputElement;

    expect(element.textContent).toContain('Seulement les miens');
    input.click();
    expect(fixture.componentInstance.checked()).toBe(true);
    input.click();
    expect(fixture.componentInstance.checked()).toBe(false);
  });
});
