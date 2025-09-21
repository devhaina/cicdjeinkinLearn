import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopupReportComponent } from './topup-report.component';

describe('TopupReportComponent', () => {
  let component: TopupReportComponent;
  let fixture: ComponentFixture<TopupReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TopupReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TopupReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
