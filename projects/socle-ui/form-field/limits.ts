import { FormControl, ValidationErrors, Validators } from '@angular/forms';

/** Adresse web, avec ou sans protocole (« exemple.fr/page »). */
const URL_FORMAT =
  /^([a-z][a-z0-9+.-]*:\/\/)?([^\s/?#.]+\.)+[^\s/?#.]{2,}\.?([/?#]\S*)?$/i;

/**
 * Erreur de longueur, avec les mêmes clés que `Validators.minLength` et
 * `Validators.maxLength`. Un champ vide n'est pas jugé : c'est le rôle de
 * `required`.
 */
export function lengthErrors(
  value: unknown,
  min: number | undefined,
  max: number | undefined,
): ValidationErrors | null {
  if (typeof value !== 'string' || !value) return null;

  const actualLength = value.length;
  if (min !== undefined && actualLength < min) {
    return { minlength: { requiredLength: min, actualLength } };
  }
  if (max !== undefined && actualLength > max) {
    return { maxlength: { requiredLength: max, actualLength } };
  }
  return null;
}

/** Erreur de plage, avec les mêmes clés que `Validators.min` et `max`. */
export function rangeErrors(
  value: unknown,
  min: number | undefined,
  max: number | undefined,
): ValidationErrors | null {
  if (value === null || value === undefined || value === '') return null;

  const actual = Number(String(value).replace(',', '.'));
  if (min !== undefined && actual < min) return { min: { min, actual } };
  if (max !== undefined && actual > max) return { max: { max, actual } };
  return null;
}

/**
 * Erreur de format : adresse e-mail ou web selon le type du champ, puis
 * `pattern`. Mêmes clés que `Validators.email` et `Validators.pattern` ;
 * `url` pour une adresse web. Un champ vide n'est pas jugé.
 */
export function formatErrors(
  value: unknown,
  type: string,
  pattern: string | RegExp | undefined,
): ValidationErrors | null {
  if (typeof value !== 'string' || !value) return null;

  const control = new FormControl(value);
  if (type === 'email' && Validators.email(control)) return { email: true };
  if (type === 'url' && !URL_FORMAT.test(value)) return { url: true };
  return pattern ? Validators.pattern(pattern)(control) : null;
}

/** Message affiché sous le champ pour une erreur de limite ou de format. */
export function limitMessage(errors: ValidationErrors | null): string {
  const french = (value: number) => String(value).replace('.', ',');

  if (errors?.['minlength']) {
    return `${errors['minlength'].requiredLength} caractères minimum`;
  }
  if (errors?.['maxlength']) {
    return `${errors['maxlength'].requiredLength} caractères maximum`;
  }
  if (errors?.['email']) return 'Adresse e-mail invalide';
  if (errors?.['url']) return 'Adresse web invalide';
  if (errors?.['pattern']) return 'Format invalide';
  if (errors?.['min']) return `Valeur minimale : ${french(errors['min'].min)}`;
  if (errors?.['max']) return `Valeur maximale : ${french(errors['max'].max)}`;
  return '';
}
