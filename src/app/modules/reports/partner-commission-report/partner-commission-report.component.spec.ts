import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartnerCommissionReportComponent } from './partner-commission-report.component';

describe('PartnerCommissionReportComponent', () => {
  let component: PartnerCommissionReportComponent;
  let fixture: ComponentFixture<PartnerCommissionReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PartnerCommissionReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PartnerCommissionReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
