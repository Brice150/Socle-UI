export class StringUtility {
  static normalize(value: string | null | undefined): string {
    return String(value ?? '')
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLowerCase();
  }

  static capitalize(value: string | null | undefined): string {
    const trimmed = (value ?? '').trim();

    return trimmed ? trimmed.charAt(0).toUpperCase() + trimmed.slice(1) : '';
  }

  static truncate(value: string | null | undefined, max = 100): string {
    const text = String(value ?? '')
      .replace(/\s+/g, ' ')
      .trim();

    if (text.length <= max) {
      return text;
    }

    const cut = text.slice(0, max - 1);
    const space = cut.lastIndexOf(' ');
    const base = space > max * 0.6 ? cut.slice(0, space) : cut;

    return `${base.replace(/[\s,;:.\-–—]+$/, '')}…`;
  }

  static canonicalName(value: string | null | undefined): string {
    const trimmed = (value ?? '').trim();
    if (!trimmed) {
      return '';
    }
    return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
  }

  static slug(value: string | null | undefined): string {
    return StringUtility.normalize(value)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  static historyKey(
    userId: string,
    name: string,
    type: string | null | undefined,
  ): string {
    return `${userId}_${StringUtility.slug(name)}_${StringUtility.slug(type)}`;
  }

  static nameFromEmail(email: string | null | undefined): string | null {
    if (!email || !email.includes('@')) {
      return null;
    }
    const prefix = email.split('@')[0];
    const base = prefix.includes('.') ? prefix.split('.')[0] : prefix;
    const cleaned = base.replace(/[^a-zA-Z0-9]/g, '');
    return cleaned || null;
  }

  static senderSuffix(senderEmail: string | null | undefined): string {
    const name = StringUtility.nameFromEmail(senderEmail);
    return name ? ` (de ${name})` : ' (copie)';
  }

  static uniqueNamesBy<T extends { name: string }>(
    existing: T[],
    incoming: T[],
    group: (item: T) => string,
    senderEmail?: string,
  ): T[] {
    const suffix = StringUtility.senderSuffix(senderEmail);
    const takenByGroup = new Map<string, Set<string>>();
    const takenIn = (item: T): Set<string> => {
      const key = group(item);
      const taken = takenByGroup.get(key) ?? new Set<string>();
      takenByGroup.set(key, taken);
      return taken;
    };
    existing.forEach((item) =>
      takenIn(item).add(StringUtility.normalize(item.name)),
    );

    return incoming.map((item) => {
      const taken = takenIn(item);
      const name = StringUtility.uniqueName(item.name, suffix, taken);
      taken.add(StringUtility.normalize(name));
      return { ...item, name };
    });
  }

  static uniqueName(base: string, suffix: string, taken: Set<string>): string {
    if (!taken.has(StringUtility.normalize(base))) {
      return base;
    }
    let candidate = `${base}${suffix}`;
    let counter = 2;
    while (taken.has(StringUtility.normalize(candidate))) {
      candidate = `${base}${suffix} (${counter})`;
      counter++;
    }
    return candidate;
  }
}
