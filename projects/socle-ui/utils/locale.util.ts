export function formatLocaleString(
  value: number,
  locale = 'fr-FR',
  options?: Intl.NumberFormatOptions,
): string {
  if (value === null || value === undefined) {
    return '';
  }
  return value.toLocaleString(locale, options);
}
