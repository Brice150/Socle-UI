import { signal } from '@angular/core';
import { describe, expect, it } from 'vitest';
import { PageState } from './page-state';

const range = (length: number) => Array.from({ length }, (_, index) => index);

describe('PageState', () => {
  it('decoupe la liste en pages', () => {
    const page = new PageState(() => range(25), 10);

    expect(page.count()).toBe(3);
    expect(page.index()).toBe(0);
    expect(page.items()).toEqual(range(10));
  });

  it('compte une seule page pour une liste vide', () => {
    const page = new PageState(() => [], 10);

    expect(page.count()).toBe(1);
    expect(page.items()).toEqual([]);
  });

  it('avance et recule sans sortir des bornes', () => {
    const page = new PageState(() => range(25), 10);

    page.next();
    page.next();
    page.next();
    expect(page.index()).toBe(2);
    expect(page.items()).toEqual([20, 21, 22, 23, 24]);
    expect(page.start()).toBe(20);

    page.previous();
    page.previous();
    page.previous();
    expect(page.index()).toBe(0);

    page.go(8);
    expect(page.index()).toBe(2);
  });

  it('reste sur la derniere page quand la liste retrecit', () => {
    const rows = signal(range(21));
    const page = new PageState(() => rows(), 10);

    page.go(2);
    rows.set(range(20));

    expect(page.index()).toBe(1);
    expect(page.items()).toEqual(range(20).slice(10));
  });

  it('revient a la premiere page quand le tri ou le filtre change', () => {
    const filter = signal('all');
    const page = new PageState(
      () => range(25),
      10,
      () => filter(),
    );

    page.next();
    expect(page.index()).toBe(1);

    filter.set('done');
    expect(page.index()).toBe(0);
  });

  it('garde la page quand seules les donnees changent', () => {
    const rows = signal(range(25));
    const page = new PageState(() => rows(), 10);

    page.next();
    rows.set(range(26));

    expect(page.index()).toBe(1);
  });

  it('se remet a zero a la demande', () => {
    const page = new PageState(() => range(25), 10);

    page.go(2);
    page.reset();

    expect(page.index()).toBe(0);
  });
});
