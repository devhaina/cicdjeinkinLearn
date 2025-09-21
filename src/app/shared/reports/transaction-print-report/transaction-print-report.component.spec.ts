import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionPrintReportComponent } from './transaction-print-report.component';

describe('TransactionPrintReportComponent', () => {
  let component: TransactionPrintReportComponent;
  let fixture: ComponentFixture<TransactionPrintReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransactionPrintReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionPrintReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
