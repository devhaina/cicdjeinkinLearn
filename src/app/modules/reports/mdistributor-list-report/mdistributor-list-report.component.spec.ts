import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MdistributorListReportComponent } from './mdistributor-list-report.component';

describe('MdistributorListReportComponent', () => {
  let component: MdistributorListReportComponent;
  let fixture: ComponentFixture<MdistributorListReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MdistributorListReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MdistributorListReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
