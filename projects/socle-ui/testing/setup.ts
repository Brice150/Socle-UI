const ignore = (): void => undefined;

class NoopIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin: string = '';
  readonly scrollMargin: string = '';
  readonly thresholds: readonly number[] = [];

  constructor(
    private readonly callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit,
  ) {
    this.rootMargin = options?.rootMargin ?? '';
  }

  observe = ignore;
  unobserve = ignore;
  disconnect = ignore;

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  trigger(entries: Partial<IntersectionObserverEntry>[]): void {
    this.callback(entries as IntersectionObserverEntry[], this);
  }
}

if (typeof globalThis.IntersectionObserver === 'undefined') {
  globalThis.IntersectionObserver =
    NoopIntersectionObserver as unknown as typeof IntersectionObserver;
}

if (typeof globalThis.matchMedia === 'undefined') {
  globalThis.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: ignore,
    removeEventListener: ignore,
    addListener: ignore,
    removeListener: ignore,
    dispatchEvent: () => false,
  })) as unknown as typeof globalThis.matchMedia;
}

const storageValues = new WeakMap<object, Map<string, string>>();
const valuesOf = (storage: object): Map<string, string> => {
  let values = storageValues.get(storage);
  if (!values) {
    values = new Map();
    storageValues.set(storage, values);
  }
  return values;
};

(['localStorage', 'sessionStorage'] as const).forEach((name) => {
  if (typeof globalThis[name]?.getItem === 'function') {
    return;
  }

  if (typeof globalThis.Storage !== 'function') {
    globalThis.Storage = class {} as unknown as typeof Storage;
  }

  const prototype = globalThis.Storage.prototype as Storage;
  if (!storageValues.has(prototype)) {
    storageValues.set(prototype, new Map());
    Object.defineProperties(prototype, {
      length: {
        configurable: true,
        get(this: object) {
          return valuesOf(this).size;
        },
      },
      clear: {
        configurable: true,
        writable: true,
        value(this: object) {
          valuesOf(this).clear();
        },
      },
      getItem: {
        configurable: true,
        writable: true,
        value(this: object, key: string) {
          return valuesOf(this).get(key) ?? null;
        },
      },
      key: {
        configurable: true,
        writable: true,
        value(this: object, index: number) {
          return [...valuesOf(this).keys()][index] ?? null;
        },
      },
      removeItem: {
        configurable: true,
        writable: true,
        value(this: object, key: string) {
          valuesOf(this).delete(key);
        },
      },
      setItem: {
        configurable: true,
        writable: true,
        value(this: object, key: string, value: string) {
          valuesOf(this).set(key, String(value));
        },
      },
    });
  }

  Object.defineProperty(globalThis, name, {
    value: Object.create(prototype),
    configurable: true,
    writable: true,
  });
});

if (typeof globalThis.scrollTo === 'undefined') {
  globalThis.scrollTo = ignore as unknown as typeof globalThis.scrollTo;
}
