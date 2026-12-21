import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { DonutChartComponent } from './donut-chart.component';

describe('DonutChartComponent', () => {
  let component: DonutChartComponent;
  let fixture: ComponentFixture<DonutChartComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(DonutChartComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('segments', [
      { label: 'Logement', value: 750, color: '#14b8a6' },
      { label: 'Nourriture', value: 250, color: '#f59e0b' },
    ]);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should split the circumference on the values', () => {
    const [first, second] = component.slices();

    expect(first.percent).toBe(75);
    expect(second.percent).toBe(25);
    expect(second.dashoffset).toBeCloseTo(-component.circumference() * 0.75, 5);
  });

  it('should render one arc per segment', () => {
    expect(fixture.nativeElement.querySelectorAll('.slice').length).toBe(2);
  });

  it('should drop empty segments', () => {
    fixture.componentRef.setInput('segments', [
      { label: 'Logement', value: 750, color: '#14b8a6' },
      { label: 'Vide', value: 0, color: '#000000' },
    ]);
    fixture.detectChanges();

    expect(component.slices().length).toBe(1);
    expect(component.slices()[0].percent).toBe(100);
  });

  it('should drop the hidden segments from the total', () => {
    fixture.componentRef.setInput('hiddenLabels', ['Nourriture']);
    fixture.detectChanges();

    expect(component.total()).toBe(750);
    expect(component.slices().length).toBe(1);
    expect(component.slices()[0].percent).toBe(100);
  });

  it('should survive an empty total', () => {
    fixture.componentRef.setInput('segments', [
      { label: 'Vide', value: 0, color: '#000000' },
    ]);
    fixture.detectChanges();

    expect(component.total()).toBe(0);
    expect(component.slices()).toEqual([]);
  });

  it('affiche le texte vide au centre sans part positive', () => {
    fixture.componentRef.setInput('segments', []);
    fixture.componentRef.setInput('emptyText', 'Aucune dépense');
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.center')?.textContent).toContain(
      'Aucune dépense',
    );
    expect(element.querySelector('svg')?.getAttribute('aria-label')).toBe(
      'Aucune dépense',
    );
  });

  it('ne dessine aucune part pendant le chargement', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelectorAll('.slice').length).toBe(0);
    expect(element.querySelector('.donut')?.getAttribute('aria-busy')).toBe(
      'true',
    );
  });
});
