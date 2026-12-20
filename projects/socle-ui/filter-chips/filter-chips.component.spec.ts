import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { FilterChipsComponent } from './filter-chips.component';

describe('FilterChipsComponent', () => {
  let component: FilterChipsComponent;
  let fixture: ComponentFixture<FilterChipsComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(FilterChipsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('chips', [
      { value: 'all', label: 'Tout', count: 28 },
      { value: 'logement', label: 'Logement', count: 4, color: '#14b8a6' },
    ]);
    fixture.componentRef.setInput('value', 'all');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should mark a single chip as active', () => {
    expect(
      fixture.nativeElement.querySelectorAll('.ui-chip.is-active').length,
    ).toBe(1);
  });

  it('should select a chip on click', () => {
    const chips = fixture.nativeElement.querySelectorAll('.ui-chip');
    chips[1].click();
    fixture.detectChanges();

    expect(component.value()).toBe('logement');
  });

  it('should hide the count when not given', () => {
    fixture.componentRef.setInput('chips', [{ value: 'all', label: 'Tout' }]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.ui-chip-count')).toBeFalsy();
  });
});
