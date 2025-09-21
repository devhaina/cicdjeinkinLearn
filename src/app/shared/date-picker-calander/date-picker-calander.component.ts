import { Component, inject } from '@angular/core';
import { NgbAlertModule, NgbCalendar, NgbDatepickerModule, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { FormsModule } from '@angular/forms';
import { JsonPipe } from '@angular/common';

@Component({
  selector: 'app-date-picker-calander',
  templateUrl: './date-picker-calander.component.html',
  styleUrls: ['./date-picker-calander.component.css']
})
export class DatePickerCalanderComponent {
 // today = inject(NgbCalendar).getToday();

	model: NgbDateStruct | undefined;
	//date!: { year: number; month: number; };
	
}
