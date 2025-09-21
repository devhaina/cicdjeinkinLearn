
import {Injectable} from "@angular/core";
import {NgbDateParserFormatter, NgbDateStruct} from "@ng-bootstrap/ng-bootstrap";

@Injectable()
export class NgbDateCustomParserFormatter extends NgbDateParserFormatter {
  override parse(value: string): NgbDateStruct | null {
    return value ? {
      day : parseInt(value.substring(0, 2), 10),
      month : parseInt(value.substring(3, 5), 10),
      year : parseInt(value.substring(6, 10), 10)
    } : null;
  }

  override format(date: NgbDateStruct | null): string {
    let day = date?.day.toString().length == 2 ? date.day : '0'+date?.day;
    let month = date?.month.toString().length == 2 ? date.month : '0'+date?.month;
    return date ? `${day}/${month}/${date.year}` : '';
  }
}