import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { ChartLegendComponent } from './chart-legend.component';

describe('ChartLegendComponent', () => {
  let component: ChartLegendComponent;
  let fixture: ComponentFixture<ChartLegendComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(ChartLegendComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', [
      { label: 'Logement', value: 750, color: '#14b8a6' },
      { label: 'Nourriture', value: 250, color: '#f59e0b' },
    ]);
    fixture.componentRef.setInput('unit', '€');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render one entry per item', () => {
    const items = fixture.nativeElement.querySelectorAll('.item');

    expect(items.length).toBe(2);
    expect(items[0].textContent).toContain('750 €');
    expect(items[0].textContent).toContain('75 %');
  });

  it('should omit the share when disabled', () => {
    fixture.componentRef.setInput('share', false);
    fixture.detectChanges();

    const items = fixture.nativeElement.querySelectorAll('.item');

    expect(items[0].textContent).toContain('750 €');
    expect(fixture.nativeElement.querySelector('.share')).toBeNull();
  });

  it('should keep the requested decimals', () => {
    fixture.componentRef.setInput('items', [
      { label: 'Poids', value: 61.4, color: '#0088ff' },
    ]);
    fixture.componentRef.setInput('unit', 'kg');
    fixture.componentRef.setInput('decimals', 1);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.value').textContent).toBe(
      '61,4 kg',
    );
  });

  it('should emit the clicked label', () => {
    let emitted = '';
    component.toggled.subscribe((label: string) => (emitted = label));

    fixture.nativeElement.querySelectorAll('.item')[1].click();

    expect(emitted).toBe('Nourriture');
  });

  it('should drop the hidden items from the share', () => {
    fixture.componentRef.setInput('hidden', ['Nourriture']);
    fixture.detectChanges();

    expect(component.visibleTotal()).toBe(750);
    expect(component.percent(component.items()[0])).toBe(100);
    expect(component.percent(component.items()[1])).toBeNull();
    expect(
      fixture.nativeElement.querySelectorAll('.item')[1].classList,
    ).toContain('is-off');
  });
});
