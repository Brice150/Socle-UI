import { describe, expect, it } from 'vitest';
import { TruncatePipe } from './truncate.pipe';

describe('TruncatePipe', () => {
  const pipe = new TruncatePipe();

  it('laisse un texte court intact', () => {
    expect(pipe.transform('Appeler le garage')).toBe('Appeler le garage');
  });

  it('coupe a 100 caracteres par defaut, ou a la limite donnee', () => {
    expect(pipe.transform('mot '.repeat(40)).length).toBeLessThanOrEqual(100);
    expect(pipe.transform('Appeler le garage demain', 12)).toBe('Appeler le…');
  });
});
