import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatViews',
})
export class FormatViewsPipe implements PipeTransform {
  transform(value: number): string {
    return new Intl.NumberFormat('fr-FR', { notation: 'compact' }).format(value);
  }
}
