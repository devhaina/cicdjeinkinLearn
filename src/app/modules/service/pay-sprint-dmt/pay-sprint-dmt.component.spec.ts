import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaySprintDmtComponent } from './pay-sprint-dmt.component';

describe('PaySprintDmtComponent', () => {
  let component: PaySprintDmtComponent;
  let fixture: ComponentFixture<PaySprintDmtComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PaySprintDmtComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaySprintDmtComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
