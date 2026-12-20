import { describe, expect, it } from 'vitest';
import { StringUtility } from './string.util';

describe('StringUtility', () => {
  it('normalise en retirant accents et casse', () => {
    expect(StringUtility.normalize('Éclair')).toBe('eclair');
    expect(StringUtility.normalize(null)).toBe('');
    expect(StringUtility.normalize(2 as unknown as string)).toBe('2');
  });

  it('met le nom en forme canonique', () => {
    expect(StringUtility.canonicalName('  tOMATE ')).toBe('Tomate');
    expect(StringUtility.canonicalName('   ')).toBe('');
  });

  it('tronque un texte trop long sur un mot entier', () => {
    expect(StringUtility.truncate('Court', 10)).toBe('Court');
    expect(StringUtility.truncate('Une tâche vraiment très longue', 20)).toBe(
      'Une tâche vraiment…',
    );
    expect(StringUtility.truncate('a'.repeat(30), 10)).toBe(
      'a'.repeat(9) + '…',
    );
    expect(StringUtility.truncate(null)).toBe('');
  });

  it('construit un slug sans caractères spéciaux', () => {
    expect(StringUtility.slug('Pâtes à la crème !')).toBe('pates-a-la-creme');
  });

  it('déduit un prénom depuis l email', () => {
    expect(StringUtility.nameFromEmail('jean.dupont@example.com')).toBe('jean');
    expect(StringUtility.nameFromEmail('pas-un-email')).toBeNull();
  });

  it('annonce l expéditeur, ou une copie', () => {
    expect(StringUtility.senderSuffix('jean@example.com')).toBe(' (de jean)');
    expect(StringUtility.senderSuffix(null)).toBe(' (copie)');
  });

  it('rend un nom unique face aux noms déjà pris', () => {
    const taken = new Set(['tarte', 'tarte (copie)']);

    expect(StringUtility.uniqueName('Gateau', ' (copie)', taken)).toBe(
      'Gateau',
    );
    expect(StringUtility.uniqueName('Tarte', ' (copie)', taken)).toBe(
      'Tarte (copie) (2)',
    );
  });

  it('met une majuscule sans toucher au reste', () => {
    expect(StringUtility.capitalize('musculation')).toBe('Musculation');
    expect(StringUtility.capitalize(' vélo ')).toBe('Vélo');
    expect(StringUtility.capitalize('')).toBe('');
    expect(StringUtility.capitalize(null)).toBe('');
  });
});
