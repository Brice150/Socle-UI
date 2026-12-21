import { signal } from '@angular/core';
import { describe, expect, it } from 'vitest';
import { ActiveFilters, FilterDraft } from './filter-draft';

interface Sample {
  kinds: string[];
  kind: string;
  done: boolean;
  from: string;
  to: string;
}

const DEFAULTS: Sample = { kinds: [], kind: '', done: false, from: '', to: '' };

function build() {
  const applied = signal<Sample>(DEFAULTS);
  const draft = new FilterDraft<Sample>({
    read: () => applied(),
    write: (value) => applied.set(value),
    defaults: () => DEFAULTS,
    describe: (value) => [
      ...ActiveFilters.many(
        value,
        'kinds',
        (kind) => kind.toUpperCase(),
        'bx-a',
      ),
      ...ActiveFilters.one(value, 'kind', (kind) => `Type ${kind}`),
      ...ActiveFilters.flag(value, 'done', 'Faits', 'bx-check'),
      ...ActiveFilters.range(value, (range) => `${range.from}→${range.to}`),
      ...ActiveFilters.custom<Sample>(
        value.kinds.length > 1,
        () => 'Plusieurs',
        undefined,
        ['kinds'],
      ),
    ],
  });

  return { applied, draft };
}

describe('FilterDraft', () => {
  it('prepare une selection dans le volet sans toucher a la page', () => {
    const { applied, draft } = build();

    draft.open();
    draft.toggle('kinds', 'a');
    draft.toggle('kinds', 'b');
    draft.set('done', true);

    expect(draft.has('kinds', 'a')).toBe(true);
    expect(draft.draftCount()).toBe(3);
    expect(draft.appliedCount()).toBe(0);
    expect(applied()).toEqual(DEFAULTS);

    draft.toggle('kinds', 'b');
    expect(draft.has('kinds', 'b')).toBe(false);

    draft.apply();
    expect(applied().kinds).toEqual(['a']);
    expect(draft.active().map((filter) => filter.label)).toEqual([
      'A',
      'Faits',
    ]);
  });

  it('repart des filtres de la page a l ouverture et vide le volet', () => {
    const { applied, draft } = build();
    applied.set({ ...DEFAULTS, kind: 'x', from: '2026-01-01' });

    draft.open();
    expect(draft.value().kind).toBe('x');
    expect(draft.active().map((filter) => filter.label)).toEqual([
      'Type x',
      '2026-01-01→',
    ]);

    draft.clear();
    expect(draft.draftCount()).toBe(0);
    expect(applied().kind).toBe('x');
  });

  it('decrit les filtres de la page et les retire tous', () => {
    const { applied, draft } = build();
    applied.set({
      kinds: ['a', 'b'],
      kind: 'x',
      done: true,
      from: '',
      to: '2026-02-01',
    });

    const labels = () => draft.active().map((filter) => filter.label);
    expect(labels()).toEqual([
      'A, B',
      'Type x',
      'Faits',
      '→2026-02-01',
      'Plusieurs',
    ]);

    expect(draft.appliedCount()).toBe(5);

    draft.open();
    draft.reset();
    expect(applied()).toEqual(DEFAULTS);
    expect(draft.value()).toEqual(DEFAULTS);
  });

  it('choisit l espace dans le volet et l applique avec le reste', () => {
    let space: string | null = 'Pro';
    const applied = signal<Sample>(DEFAULTS);
    const draft = new FilterDraft<Sample>({
      read: () => applied(),
      write: (value) => applied.set(value),
      defaults: () => DEFAULTS,
      describe: (value) => ActiveFilters.flag(value, 'done', 'Faits'),
      space: {
        read: () => space,
        write: (value) => (space = value),
      },
    });

    expect(draft.appliedCount()).toBe(1);

    draft.open();
    expect(draft.space()).toBe('Pro');
    draft.space.set('Perso');
    draft.set('done', true);
    expect(draft.draftCount()).toBe(2);
    draft.apply();
    expect(space).toBe('Perso');
    expect(applied().done).toBe(true);

    draft.open();
    draft.clear();
    expect(draft.space()).toBeNull();
    expect(space).toBe('Perso');

    draft.reset();
    expect(space).toBeNull();
    expect(draft.appliedCount()).toBe(0);
  });

  it('combine plusieurs espaces en OU dans une seule puce', () => {
    const spaces = signal<string[]>(['Pro']);
    const applied = signal<Sample>(DEFAULTS);
    const draft = new FilterDraft<Sample>({
      read: () => applied(),
      write: (value) => applied.set(value),
      defaults: () => DEFAULTS,
      describe: () => [],
      spaces: {
        read: () => spaces(),
        write: (value) => spaces.set(value),
        icon: () => 'bxs-briefcase',
      },
    });

    draft.open();
    expect(draft.spaces()).toEqual(['Pro']);
    draft.toggleSpace('Projets');
    expect(draft.hasSpace('Projets')).toBe(true);
    expect(draft.draftCount()).toBe(1);
    draft.apply();
    expect(spaces()).toEqual(['Pro', 'Projets']);

    // Une seule puce, un seul filtre compté.
    const [chip] = draft.chips();
    expect(chip).toEqual(
      expect.objectContaining({
        label: 'Pro, Projets',
        items: ['Pro', 'Projets'],
        icon: 'bxs-briefcase',
        space: true,
      }),
    );
    expect(draft.appliedCount()).toBe(1);

    // La croix retire tout le filtre d'espace.
    draft.remove(chip);
    expect(spaces()).toEqual([]);
    expect(draft.chips()).toEqual([]);
  });

  it('remplace l espace unique au lieu de l ajouter', () => {
    let space: string | null = 'Pro';
    const draft = new FilterDraft<Sample>({
      read: () => DEFAULTS,
      write: () => undefined,
      defaults: () => DEFAULTS,
      describe: () => [],
      space: { read: () => space, write: (value) => (space = value) },
    });

    draft.open();
    draft.toggleSpace('Perso');
    expect(draft.space()).toBe('Perso');
    draft.toggleSpace('Perso');
    expect(draft.space()).toBeNull();
  });

  it('garde la liste des valeurs d un choix multiple pour sa puce', () => {
    const value = { ...DEFAULTS, kinds: ['a', 'b'] };
    const [chip] = ActiveFilters.many(value, 'kinds', (item) =>
      item.toUpperCase(),
    );
    expect(chip.label).toBe('A, B');
    expect(chip.items).toEqual(['A', 'B']);
  });

  it('retire un filtre a la fois depuis sa puce', () => {
    const { applied, draft } = build();
    applied.set({
      kinds: ['a', 'b'],
      kind: 'x',
      done: true,
      from: '2026-01-01',
      to: '2026-02-01',
    });

    const chip = (label: string) =>
      draft.chips().find((filter) => filter.label === label)!;

    draft.remove(chip('Faits'));
    expect(applied().done).toBe(false);

    draft.remove(chip('2026-01-01→2026-02-01'));
    expect(applied()).toEqual(
      expect.objectContaining({ from: '', to: '', kind: 'x' }),
    );

    draft.remove(chip('Plusieurs'));
    expect(applied().kinds).toEqual([]);

    draft.remove(chip('Type x'));
    expect(applied()).toEqual(DEFAULTS);

    // Un filtre sans clé ne change rien.
    applied.set({ ...DEFAULTS, done: true });
    draft.remove({ label: 'Rien' });
    expect(applied().done).toBe(true);
  });

  it('montre l espace en premiere puce et le retire seul', () => {
    let space: string | null = 'Pro';
    const applied = signal<Sample>({ ...DEFAULTS, done: true });
    const draft = new FilterDraft<Sample>({
      read: () => applied(),
      write: (value) => applied.set(value),
      defaults: () => DEFAULTS,
      describe: (value) => ActiveFilters.flag(value, 'done', 'Faits'),
      space: {
        read: () => space,
        write: (value) => (space = value),
        icon: () => 'bxs-briefcase',
      },
    });

    const chips = draft.chips();
    expect(chips.map((filter) => filter.label)).toEqual(['Pro', 'Faits']);
    expect(chips[0].icon).toBe('bxs-briefcase');

    draft.remove(chips[0]);
    expect(space).toBeNull();
    expect(applied().done).toBe(true);
  });

  it('traite une liste absente comme vide', () => {
    const { draft } = build();
    draft.value.set({ ...DEFAULTS, kinds: undefined as unknown as string[] });

    expect(draft.has('kinds', 'a')).toBe(false);
    draft.toggle('kinds', 'a');
    expect(draft.value().kinds).toEqual(['a']);
  });
});
