import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import {
  compareValues,
  DataTableComponent,
  TableCellDirective,
  UiTableColumn,
} from './data-table.component';

interface Row {
  name: string;
  count: number;
}

const COLUMNS: UiTableColumn<Row>[] = [
  { key: 'name', label: 'Origine' },
  { key: 'count', label: 'Comptes', numeric: true },
];

@Component({
  imports: [DataTableComponent, TableCellDirective],
  template: `
    <ui-data-table [columns]="columns" [rows]="rows" caption="Cohortes">
      <ng-template uiTableCell let-row let-column="column" let-value="value">
        @if (column.key === 'count') {
          <strong>{{ value }}</strong>
        } @else {
          {{ row.name }}
        }
      </ng-template>
    </ui-data-table>
  `,
})
class TemplatedHost {
  columns = COLUMNS;
  rows: Row[] = [{ name: 'Google', count: 12 }];
}

describe('DataTableComponent', () => {
  function render(rows: Row[]): HTMLElement {
    TestBed.configureTestingModule({ imports: [DataTableComponent] });
    const fixture = TestBed.createComponent(DataTableComponent<Row>);
    fixture.componentRef.setInput('columns', COLUMNS);
    fixture.componentRef.setInput('rows', rows);
    fixture.componentRef.setInput('caption', 'Cohortes');
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('rend un vrai tableau avec legende et en-tetes', () => {
    const element = render([
      { name: 'Google', count: 12 },
      { name: 'Direct', count: 3 },
    ]);

    expect(element.querySelector('caption')?.textContent?.trim()).toBe(
      'Cohortes',
    );
    expect(element.querySelector('caption')?.classList).toContain(
      'visually-hidden',
    );
    const headers = [...element.querySelectorAll('thead th')];
    expect(headers.map((th) => th.getAttribute('scope'))).toEqual([
      'col',
      'col',
    ]);
    expect(headers[1].classList).toContain('is-numeric');

    const firstRow = element.querySelectorAll('tbody tr')[0];
    expect(firstRow.querySelector('th')?.getAttribute('scope')).toBe('row');
    expect(firstRow.querySelector('th')?.textContent?.trim()).toBe('Google');
    expect(firstRow.querySelector('td')?.textContent?.trim()).toBe('12');
  });

  it('affiche le texte vide sans lignes', () => {
    const element = render([]);

    expect(element.querySelector('table')).toBeNull();
    expect(element.textContent).toContain('Aucune donnée');
  });

  it('utilise le gabarit de cellule fourni', () => {
    TestBed.configureTestingModule({ imports: [TemplatedHost] });
    const fixture = TestBed.createComponent(TemplatedHost);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('td strong')?.textContent).toBe('12');
    expect(element.querySelector('tbody th')?.textContent?.trim()).toBe(
      'Google',
    );
  });

  describe('tri, selection et lignes cliquables', () => {
    const SORTABLE: UiTableColumn<Row>[] = [
      { key: 'name', label: 'Origine', sortable: true },
      { key: 'count', label: 'Comptes', numeric: true, sortable: true },
    ];
    const ROWS: Row[] = [
      { name: 'Été', count: 3 },
      { name: 'automne', count: 12 },
      { name: 'Hiver', count: 7 },
    ];

    function mount(extra: Record<string, unknown> = {}) {
      TestBed.configureTestingModule({ imports: [DataTableComponent] });
      const fixture = TestBed.createComponent(DataTableComponent<Row>);
      fixture.componentRef.setInput('columns', SORTABLE);
      fixture.componentRef.setInput('rows', ROWS);
      fixture.componentRef.setInput('caption', 'Saisons');
      fixture.componentRef.setInput('trackKey', 'name');
      Object.entries(extra).forEach(([key, value]) =>
        fixture.componentRef.setInput(key, value),
      );
      fixture.detectChanges();
      return fixture;
    }

    const names = (element: HTMLElement) =>
      [...element.querySelectorAll('tbody th')].map((th) =>
        th.textContent?.trim(),
      );

    it('trie au clic : croissant, decroissant puis aucun tri', () => {
      const fixture = mount();
      const element = fixture.nativeElement as HTMLElement;
      const header = element.querySelectorAll('thead th')[1];
      const button = header.querySelector('button')!;

      expect(header.getAttribute('aria-sort')).toBe('none');
      button.click();
      fixture.detectChanges();
      expect(header.getAttribute('aria-sort')).toBe('ascending');
      expect(names(element)).toEqual(['Été', 'Hiver', 'automne']);

      button.click();
      fixture.detectChanges();
      expect(header.getAttribute('aria-sort')).toBe('descending');
      expect(names(element)).toEqual(['automne', 'Hiver', 'Été']);

      button.click();
      fixture.detectChanges();
      expect(fixture.componentInstance.sort()).toBeNull();
      expect(names(element)).toEqual(['Été', 'automne', 'Hiver']);
    });

    it('trie le texte a la francaise sans tenir compte des accents', () => {
      const fixture = mount({ sort: { key: 'name', direction: 'asc' } });

      expect(names(fixture.nativeElement)).toEqual(['automne', 'Été', 'Hiver']);
    });

    it('selectionne une ligne puis toutes', () => {
      const fixture = mount({ selectable: true });
      const element = fixture.nativeElement as HTMLElement;
      const boxes = element.querySelectorAll<HTMLInputElement>(
        'tbody input[type="checkbox"]',
      );

      boxes[1].click();
      fixture.detectChanges();
      expect(fixture.componentInstance.selection()).toEqual(['automne']);
      const all = element.querySelector<HTMLInputElement>(
        'thead input[type="checkbox"]',
      )!;
      expect(all.indeterminate).toBe(true);

      all.click();
      fixture.detectChanges();
      expect(fixture.componentInstance.selection()).toEqual([
        'Été',
        'automne',
        'Hiver',
      ]);

      all.click();
      expect(fixture.componentInstance.selection()).toEqual([]);
    });

    it('emet la ligne cliquee, au clic comme au clavier', () => {
      const fixture = mount({ clickable: true });
      const clicked: Row[] = [];
      fixture.componentInstance.rowClick.subscribe((row) => clicked.push(row));
      const rows = (fixture.nativeElement as HTMLElement).querySelectorAll(
        'tbody tr',
      );

      (rows[0] as HTMLElement).click();
      rows[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

      expect(clicked.map((row) => row.name)).toEqual(['Été', 'Hiver']);
      expect(rows[0].getAttribute('tabindex')).toBe('0');
    });

    it('compare nombres, dates, textes et valeurs vides', () => {
      expect(compareValues(2, 10)).toBeLessThan(0);
      expect(
        compareValues(new Date(2026, 0, 2), new Date(2026, 0, 1)),
      ).toBeGreaterThan(0);
      expect(compareValues('item 2', 'item 10')).toBeLessThan(0);
      expect(compareValues(null, 'a')).toBe(1);
      expect(compareValues('a', '')).toBe(-1);
      expect(compareValues(null, '')).toBe(0);
    });
  });

  describe('etats', () => {
    function renderWith(rows: Row[], inputs: Record<string, unknown>) {
      TestBed.configureTestingModule({ imports: [DataTableComponent] });
      const fixture = TestBed.createComponent(DataTableComponent<Row>);
      fixture.componentRef.setInput('columns', COLUMNS);
      fixture.componentRef.setInput('rows', rows);
      fixture.componentRef.setInput('caption', 'Cohortes');
      Object.entries(inputs).forEach(([key, value]) =>
        fixture.componentRef.setInput(key, value),
      );
      fixture.detectChanges();
      return fixture.nativeElement as HTMLElement;
    }

    it('affiche un etat vide avec le texte fourni', () => {
      const element = renderWith([], { emptyText: 'Aucune cohorte' });
      expect(element.querySelector('table')).toBeNull();
      expect(element.querySelector('.ui-empty')?.textContent).toContain(
        'Aucune cohorte',
      );
    });

    it('garde les en-tetes et montre des lignes squelettes en chargement', () => {
      const element = renderWith([], { loading: true, loadingRows: 4 });
      expect(element.querySelectorAll('thead th').length).toBe(2);
      expect(element.querySelectorAll('tbody tr.is-loading').length).toBe(4);
      expect(
        element.querySelector('.ui-table-wrap')?.getAttribute('aria-busy'),
      ).toBe('true');
      expect(element.querySelector('[role="status"]')?.textContent).toContain(
        'Chargement',
      );
    });

    it('masque les lignes existantes pendant un rechargement', () => {
      const element = renderWith([{ name: 'Google', count: 12 }], {
        loading: true,
      });
      expect(element.textContent).not.toContain('Google');
    });
  });

  it('should add a total row', () => {
    const table = TestBed.createComponent(DataTableComponent<{ name: string }>);
    table.componentRef.setInput('caption', 'Scores');
    table.componentRef.setInput('columns', [{ key: 'name', label: 'Nom' }]);
    table.componentRef.setInput('rows', [{ name: 'Camille' }]);
    table.componentRef.setInput('totals', {});
    table.detectChanges();

    expect(
      table.nativeElement.querySelector('tfoot th').textContent.trim(),
    ).toBe('Total');
  });
});
