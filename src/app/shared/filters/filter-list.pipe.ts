import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filterList'
})
export class FilterListPipe implements PipeTransform {

  transform(items: any[], searchText: string, fields: string[]): any[] {
    if (!items || !searchText || !fields.length) return items;

    searchText = searchText.toLowerCase();

    return items.filter(item =>
      fields.some(field =>
        item[field]?.toString().toLowerCase().includes(searchText)
      )
    );
  }

}
