import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DatePickerCalanderComponent } from './date-picker-calander.component';

describe('DatePickerCalanderComponent', () => {
  let component: DatePickerCalanderComponent;
  let fixture: ComponentFixture<DatePickerCalanderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DatePickerCalanderComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DatePickerCalanderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
