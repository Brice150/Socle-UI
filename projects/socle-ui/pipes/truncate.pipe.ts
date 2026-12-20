import { Pipe, PipeTransform } from '@angular/core';
import { StringUtility } from '@brice150/socle-ui/utils';

@Pipe({ name: 'truncate' })
export class TruncatePipe implements PipeTransform {
  transform(value: string | null | undefined, max = 100): string {
    return StringUtility.truncate(value, max);
  }
}
