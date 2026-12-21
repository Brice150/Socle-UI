import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { configureTestBed } from '../testing/test-setup';
import { SparkBarsComponent } from './spark-bars.component';

describe('SparkBarsComponent', () => {
  let component: SparkBarsComponent;
  let fixture: ComponentFixture<SparkBarsComponent>;

  beforeEach(async () => {
    await configureTestBed();
    fixture = TestBed.createComponent(SparkBarsComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('values', [2, 4, 0, 8]);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should scale the bars on the highest value', () => {
    const ratios = component.bars().map((bar) => bar.ratio);

    expect(ratios).toEqual([0.25, 0.5, 0, 1]);
    expect(fixture.nativeElement.querySelectorAll('.bar').length).toBe(4);
  });

  it('should survive an all zero series', () => {
    fixture.componentRef.setInput('values', [0, 0, 0]);
    fixture.detectChanges();

    expect(component.bars().every((bar) => bar.ratio === 0)).toBe(true);
  });

  it('should describe the hovered bar', () => {
    fixture.componentRef.setInput('labels', ['L', 'M', 'M', 'J']);
    fixture.componentRef.setInput('unit', '€');
    fixture.detectChanges();

    expect(component.current()?.label).toBe('L');

    component.highlight(3);
    fixture.detectChanges();

    expect(component.current()?.label).toBe('J');
    expect(fixture.nativeElement.querySelector('.tip').textContent).toContain(
      '8 €',
    );
    component.clearHighlight();

    expect(component.current()?.label).toBe('L');
  });

  it('should follow the last value when it is highlighted', () => {
    fixture.componentRef.setInput('highlightLast', true);
    fixture.detectChanges();

    expect(component.current()?.value).toBe(8);
  });

  it('should draw a scale from the highest value', () => {
    expect(fixture.nativeElement.querySelector('.grid')).toBeFalsy();

    fixture.componentRef.setInput('scale', true);
    fixture.detectChanges();

    expect(component.scaleLines().map((line) => line.label)).toEqual([
      '8',
      '4',
      '0',
    ]);
    expect(fixture.nativeElement.querySelectorAll('.grid-line').length).toBe(3);
  });

  it('should thin out the labels on request', () => {
    fixture.componentRef.setInput('labels', ['L', 'M', 'M', 'J']);
    fixture.componentRef.setInput('labelStep', 2);
    fixture.detectChanges();

    expect(component.bars().map((bar) => bar.showLabel)).toEqual([
      true,
      false,
      true,
      true,
    ]);
  });

  it('should stack one segment per series', () => {
    fixture.componentRef.setInput('values', []);
    fixture.componentRef.setInput('series', [
      { label: 'PEA', color: '#0088ff', values: [10, 30] },
      { label: 'Livret', color: '#14b8a6', values: [10, 10] },
    ]);
    fixture.detectChanges();

    expect(component.totals()).toEqual([20, 40]);
    expect(component.bars().map((bar) => bar.ratio)).toEqual([0.5, 1]);
    expect(fixture.nativeElement.querySelectorAll('.segment').length).toBe(4);
    expect(component.bars()[1].segments[0].share).toBeCloseTo(0.75, 5);
  });

  it('should drop the hidden series from the stack', () => {
    fixture.componentRef.setInput('values', []);
    fixture.componentRef.setInput('series', [
      { label: 'PEA', color: '#0088ff', values: [10, 30] },
      { label: 'Livret', color: '#14b8a6', values: [10, 10] },
    ]);
    fixture.componentRef.setInput('hiddenLabels', ['PEA']);
    fixture.detectChanges();

    expect(component.totals()).toEqual([10, 10]);
    expect(fixture.nativeElement.querySelectorAll('.segment').length).toBe(2);
  });

  it('should only total the column until a segment is hovered', () => {
    fixture.componentRef.setInput('values', []);
    fixture.componentRef.setInput('labels', ['2026', '2027']);
    fixture.componentRef.setInput('unit', '€');
    fixture.componentRef.setInput('series', [
      { label: 'PEA', color: '#0088ff', values: [10, 30] },
      { label: 'Livret', color: '#14b8a6', values: [10, 10] },
    ]);
    fixture.detectChanges();

    component.highlight(1);
    fixture.detectChanges();

    const rows = () =>
      [...fixture.nativeElement.querySelectorAll('.tip-row')].map(
        (row: HTMLElement) => row.textContent?.replace(/s+/g, ' ').trim(),
      );

    expect(rows()).toEqual(['Total 40 €']);

    component.highlightSegment('PEA');
    fixture.detectChanges();

    expect(rows()).toEqual(['PEA 30 €', 'Total 40 €']);
  });

  it('should single out the hovered segment', () => {
    fixture.componentRef.setInput('values', []);
    fixture.componentRef.setInput('series', [
      { label: 'PEA', color: '#0088ff', values: [10, 30] },
      { label: 'Livret', color: '#14b8a6', values: [10, 10] },
    ]);
    fixture.detectChanges();

    component.highlight(0);
    component.highlightSegment('PEA');
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelectorAll('.segment.is-muted').length,
    ).toBe(2);
    expect(
      fixture.nativeElement.querySelector('.tip-row.is-active').textContent,
    ).toContain('PEA');

    component.clearHighlight();
    fixture.detectChanges();

    expect(component.activeSegment()).toBeNull();
  });

  it('should draw as many grid lines as asked', () => {
    fixture.componentRef.setInput('scale', true);
    fixture.componentRef.setInput('gridLines', 5);
    fixture.detectChanges();

    expect(component.scaleLines().map((line) => line.label)).toEqual([
      '8',
      '6',
      '4',
      '2',
      '0',
    ]);
    expect(fixture.nativeElement.querySelectorAll('.grid-line').length).toBe(5);
  });

  it('should render the labels when given', () => {
    expect(fixture.nativeElement.querySelector('.labels')).toBeFalsy();

    fixture.componentRef.setInput('labels', ['L', 'M', 'M', 'J']);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.labels span').length).toBe(
      4,
    );
  });

  it("ancre les dates des extremites a l'interieur du graphe", () => {
    fixture.componentRef.setInput('labels', ['L', 'M', 'M', 'J']);
    fixture.detectChanges();

    expect(component.axisLabels().map((tick) => tick.anchor)).toEqual([
      'start',
      'middle',
      'middle',
      'end',
    ]);
  });

  it('ne garde que les dates affichees', () => {
    fixture.componentRef.setInput('labels', ['L', 'M', 'M', 'J']);
    fixture.componentRef.setInput('labelStep', 2);
    fixture.detectChanges();

    expect(component.axisLabels().map((tick) => tick.index)).toEqual([0, 2, 3]);
  });

  it("garde le nom de l'evenement pour le survol de son repere", () => {
    fixture.componentRef.setInput('marks', [
      { index: 1, label: 'Début du sport', color: '#7c3aed' },
    ]);
    fixture.detectChanges();

    const mark = fixture.nativeElement.querySelector('.mark');
    const label = mark.querySelector('.mark-label');

    expect(mark.style.left).toBe('37.5%');
    expect(mark.getAttribute('title')).toBe('Début du sport');
    expect(label.textContent.trim()).toBe('Début du sport');
  });

  it('espace les dates qui se chevaucheraient', () => {
    fixture.componentRef.setInput(
      'values',
      Array.from({ length: 40 }, () => 1),
    );
    fixture.componentRef.setInput(
      'labels',
      Array.from({ length: 40 }, (unused, index) => `J${index}`),
    );
    fixture.componentRef.setInput('labelStep', 5);
    fixture.detectChanges();

    const lefts = component.axisLabels().map((tick) => tick.left);
    const gaps = lefts.slice(1).map((left, index) => left - lefts[index]);

    expect(gaps.every((gap) => gap >= 9)).toBe(true);
    expect(component.axisLabels().at(-1)!.index).toBe(39);
  });

  it('espace les dates selon leur largeur reelle a l ecran', () => {
    fixture.componentRef.setInput(
      'values',
      Array.from({ length: 20 }, () => 1),
    );
    fixture.componentRef.setInput(
      'labels',
      Array.from(
        { length: 20 },
        (unused, index) => `${String(index + 1).padStart(2, '0')}/06/26`,
      ),
    );
    component.plotWidth.set(300);
    fixture.detectChanges();

    const ticks = component.axisLabels();
    const labelWidth = (8 * 6 * 100) / 300;

    for (let index = 1; index < ticks.length; index++) {
      const previous = ticks[index - 1];
      const tick = ticks[index];
      const right = previous.anchor === 'start' ? labelWidth : labelWidth / 2;
      const left = tick.anchor === 'end' ? labelWidth : labelWidth / 2;

      expect(tick.left - previous.left).toBeGreaterThanOrEqual(right + left);
    }
    expect(ticks.at(-1)!.index).toBe(19);
    expect(ticks.length).toBeLessThan(6);
  });

  it('affiche les decimales demandees', () => {
    fixture.componentRef.setInput('decimals', 1);
    fixture.componentRef.setInput('unit', 'kg');
    fixture.detectChanges();

    expect(component.format(72.45)).toBe('72,5 kg');
    expect(component.format(72)).toBe('72 kg');
  });

  it('garde la derniere date au detriment de sa voisine collee', () => {
    fixture.componentRef.setInput(
      'values',
      Array.from({ length: 11 }, () => 1),
    );
    fixture.componentRef.setInput(
      'labels',
      Array.from({ length: 11 }, (unused, index) => `J${index}`),
    );
    fixture.componentRef.setInput('labelStep', 5);
    fixture.detectChanges();

    expect(component.axisLabels().map((tick) => tick.index)).toEqual([
      0, 5, 10,
    ]);
  });

  it('place les points d une courbe a leur date', () => {
    fixture.componentRef.setInput('values', []);
    fixture.componentRef.setInput('lines', [
      { label: 'Patrimoine', color: 'red', values: [10, 20, 30] },
    ]);
    fixture.componentRef.setInput('positions', [0, 90, 100]);
    fixture.detectChanges();

    const [first, second, third] = component.bars();

    expect(component.timed()).toBe(true);
    expect(first.x).toBeCloseTo(2);
    expect(second.x).toBeCloseTo(88.4);
    expect(third.x).toBeCloseTo(98);
    expect(second.left).toBeCloseTo((first.x + second.x) / 2);
    expect(third.left! + third.width!).toBeCloseTo(100);

    const columns = fixture.nativeElement.querySelectorAll(
      '.bars.is-timed .column',
    ) as NodeListOf<HTMLElement>;

    expect(columns[1].style.left).toContain('%');
  });

  it('garde l espacement regulier pour des barres', () => {
    fixture.componentRef.setInput('positions', [0, 90, 100, 200]);
    fixture.detectChanges();

    expect(component.timed()).toBe(false);
    expect(component.bars()[0].x).toBeCloseTo(12.5);
  });

  it('affiche un etat vide sans valeur', () => {
    fixture.componentRef.setInput('values', []);
    fixture.componentRef.setInput('emptyText', 'Rien cette semaine');
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.ui-empty')?.textContent).toContain(
      'Rien cette semaine',
    );
  });

  it('remplace le graphique par un squelette en chargement', () => {
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('.ui-skeleton')).not.toBeNull();
    expect(element.querySelector('.plot')).toBeNull();
  });
});
