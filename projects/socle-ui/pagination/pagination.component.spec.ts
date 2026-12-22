import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { configureTestBed } from '../testing/test-setup';
import { PageState } from '@brice150/socle-ui/utils';
import { PaginationComponent } from './pagination.component';

describe('PaginationComponent', () => {
  let fixture: ComponentFixture<PaginationComponent>;
  const rows = signal(Array.from({ length: 25 }, (_, index) => index));
  let page: PageState<number>;

  const element = (): HTMLElement => fixture.nativeElement;
  const buttons = () =>
    element().querySelectorAll<HTMLButtonElement>('.pagination button');

  beforeEach(async () => {
    rows.set(Array.from({ length: 25 }, (_, index) => index));
    page = new PageState(() => rows(), 10);
    await configureTestBed();
    fixture = TestBed.createComponent(PaginationComponent);
    fixture.componentRef.setInput('state', page);
    fixture.detectChanges();
  });

  it('affiche la page courante sur le total', () => {
    expect(element().querySelector('.page-info')?.textContent).toContain(
      '1 / 3',
    );
    expect(buttons()[0].disabled).toBe(true);
    expect(buttons()[1].disabled).toBe(false);
  });

  it('change de page depuis les boutons', () => {
    buttons()[1].click();
    buttons()[1].click();
    fixture.detectChanges();

    expect(page.index()).toBe(2);
    expect(element().querySelector('.page-info')?.textContent).toContain(
      '3 / 3',
    );
    expect(buttons()[1].disabled).toBe(true);

    buttons()[0].click();
    fixture.detectChanges();

    expect(page.index()).toBe(1);
  });

  it('se masque quand tout tient sur une page', () => {
    rows.set([1, 2, 3]);
    fixture.detectChanges();

    expect(element().querySelector('.pagination')).toBeNull();
  });

  it('should page from page and total, without a PageState', () => {
    const plain = TestBed.createComponent(PaginationComponent);
    plain.componentRef.setInput('total', 3);
    plain.detectChanges();

    plain.nativeElement.querySelectorAll('button')[1].click();
    plain.detectChanges();

    expect(plain.componentInstance.page()).toBe(2);
    expect(plain.nativeElement.textContent).toContain('2 / 3');
  });
});
