import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartnerEodBalanceReportComponent } from './partner-eod-balance-report.component';

describe('PartnerEodBalanceReportComponent', () => {
  let component: PartnerEodBalanceReportComponent;
  let fixture: ComponentFixture<PartnerEodBalanceReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PartnerEodBalanceReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PartnerEodBalanceReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
