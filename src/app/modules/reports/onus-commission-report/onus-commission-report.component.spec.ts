import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OnusCommissionReportComponent } from './onus-commission-report.component';

describe('OnusCommissionReportComponent', () => {
  let component: OnusCommissionReportComponent;
  let fixture: ComponentFixture<OnusCommissionReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OnusCommissionReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OnusCommissionReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
