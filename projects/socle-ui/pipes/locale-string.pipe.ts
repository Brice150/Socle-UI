import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'localeString',
  standalone: true,
})
export class LocaleStringPipe implements PipeTransform {
  transform(
    value: number | null | undefined,
    locale = 'fr-FR',
    options?: Intl.NumberFormatOptions,
  ): string {
    if (value === null || value === undefined) {
      return '';
    }
    return value.toLocaleString(locale, options);
  }
}
