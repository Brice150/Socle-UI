import { computed, linkedSignal, Signal } from '@angular/core';

/**
 * Découpe une liste en pages. La page revient à la première dès que
 * `resetOn` change (tri, filtre…) et reste dans les bornes quand la
 * liste rétrécit, par exemple après une suppression sur la dernière page.
 */
export class PageState<T> {
  private readonly requested = linkedSignal<unknown, number>({
    source: () => this.resetOn(),
    computation: () => 0,
  });

  readonly count = computed(() =>
    Math.max(1, Math.ceil(this.source().length / this.size)),
  );

  readonly index = computed(() =>
    Math.min(Math.max(this.requested(), 0), this.count() - 1),
  );

  readonly items: Signal<T[]> = computed(() => {
    const start = this.index() * this.size;
    return this.source().slice(start, start + this.size);
  });

  readonly start = computed(() => this.index() * this.size);

  constructor(
    private readonly source: () => T[],
    readonly size = 10,
    private readonly resetOn: () => unknown = () => null,
  ) {}

  previous(): void {
    this.go(this.index() - 1);
  }

  next(): void {
    this.go(this.index() + 1);
  }

  go(index: number): void {
    this.requested.set(Math.min(Math.max(index, 0), this.count() - 1));
  }

  reset(): void {
    this.requested.set(0);
  }
}
