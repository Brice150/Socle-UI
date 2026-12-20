/** Version sémantique MAJEURE.MINEURE.CORRECTIF. */
export interface SemVer {
  major: number;
  minor: number;
  patch: number;
}

/** Nature d'un passage d'une version à une autre. */
export type VersionBump = 'major' | 'minor' | 'patch';

const SEMVER = /^(\d+)\.(\d+)\.(\d+)$/;

export function parseSemVer(value: string | null | undefined): SemVer | null {
  const match = SEMVER.exec((value ?? '').trim());
  return match
    ? { major: +match[1], minor: +match[2], patch: +match[3] }
    : null;
}

/** Négatif si `a` précède `b`, positif s'il le suit, zéro à égalité. */
export function compareSemVer(a: string, b: string): number {
  const left = parseSemVer(a);
  const right = parseSemVer(b);

  if (!left || !right) {
    throw new Error(`Version invalide : ${left ? b : a}`);
  }

  return (
    left.major - right.major ||
    left.minor - right.minor ||
    left.patch - right.patch
  );
}

/**
 * Ce qui change entre deux versions, ou `null` si `to` n'est pas plus récente
 * (ou si l'une des deux est illisible).
 */
export function versionBump(
  from: string | null | undefined,
  to: string | null | undefined,
): VersionBump | null {
  const before = parseSemVer(from);
  const after = parseSemVer(to);

  if (!before || !after || compareSemVer(to!, from!) <= 0) {
    return null;
  }

  if (after.major !== before.major) return 'major';
  if (after.minor !== before.minor) return 'minor';
  return 'patch';
}
