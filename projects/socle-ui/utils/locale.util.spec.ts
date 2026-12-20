import { describe, expect, it } from 'vitest';
import { formatLocaleString } from './locale.util';

function spaces(value: string): string {
  return value.replace(/\u202f|\u00a0/g, ' ');
}

describe('formatLocaleString', () => {
  it('formate un nombre avec les séparateurs français', () => {
    expect(spaces(formatLocaleString(1234.5))).toBe('1 234,5');
  });

  it('renvoie une chaîne vide sans valeur', () => {
    expect(formatLocaleString(null as unknown as number)).toBe('');
    expect(formatLocaleString(undefined as unknown as number)).toBe('');
  });

  it('transmet les options de formatage', () => {
    expect(
      spaces(
        formatLocaleString(12, 'fr-FR', {
          minimumFractionDigits: 2,
        }),
      ),
    ).toBe('12,00');
  });
});
