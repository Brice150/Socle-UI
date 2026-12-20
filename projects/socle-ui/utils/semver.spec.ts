import { describe, expect, it } from 'vitest';
import { compareSemVer, parseSemVer, versionBump } from './semver';

describe('semver', () => {
  it('lit une version MAJEURE.MINEURE.CORRECTIF', () => {
    expect(parseSemVer('2.10.3')).toEqual({ major: 2, minor: 10, patch: 3 });
    expect(parseSemVer(' 1.0.0 ')).toEqual({ major: 1, minor: 0, patch: 0 });
  });

  it('refuse ce qui n est pas une version', () => {
    expect(parseSemVer('1.0')).toBeNull();
    expect(parseSemVer('v1.0.0')).toBeNull();
    expect(parseSemVer(null)).toBeNull();
  });

  it('compare numeriquement, pas alphabetiquement', () => {
    expect(compareSemVer('1.10.0', '1.9.0')).toBeGreaterThan(0);
    expect(compareSemVer('1.0.0', '1.0.1')).toBeLessThan(0);
    expect(compareSemVer('2.0.0', '2.0.0')).toBe(0);
    expect(() => compareSemVer('1.0', '1.0.0')).toThrow('1.0');
    expect(() => compareSemVer('1.0.0', 'v2')).toThrow('v2');
  });

  it('qualifie le passage d une version a une autre', () => {
    expect(versionBump('1.4.2', '2.0.0')).toBe('major');
    expect(versionBump('1.4.2', '1.5.0')).toBe('minor');
    expect(versionBump('1.4.2', '1.4.3')).toBe('patch');
  });

  it('ne signale rien sans montee de version', () => {
    expect(versionBump('1.4.2', '1.4.2')).toBeNull();
    expect(versionBump('1.5.0', '1.4.9')).toBeNull();
    expect(versionBump(null, '1.0.0')).toBeNull();
  });
});
