import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VendorWiseTxnReportComponent } from './vendor-wise-txn-report.component';

describe('VendorWiseTxnReportComponent', () => {
  let component: VendorWiseTxnReportComponent;
  let fixture: ComponentFixture<VendorWiseTxnReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VendorWiseTxnReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VendorWiseTxnReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
