import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RefundLogReportComponent } from './refund-log-report.component';

describe('RefundLogReportComponent', () => {
  let component: RefundLogReportComponent;
  let fixture: ComponentFixture<RefundLogReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RefundLogReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RefundLogReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
