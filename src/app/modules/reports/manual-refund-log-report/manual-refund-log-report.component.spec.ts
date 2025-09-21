import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManualRefundLogReportComponent } from './manual-refund-log-report.component';

describe('ManualRefundLogReportComponent', () => {
  let component: ManualRefundLogReportComponent;
  let fixture: ComponentFixture<ManualRefundLogReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManualRefundLogReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManualRefundLogReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
