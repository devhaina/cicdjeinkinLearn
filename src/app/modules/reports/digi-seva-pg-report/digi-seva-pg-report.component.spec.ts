import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DigiSevaPgReportComponent } from './digi-seva-pg-report.component';

describe('DigiSevaPgReportComponent', () => {
  let component: DigiSevaPgReportComponent;
  let fixture: ComponentFixture<DigiSevaPgReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DigiSevaPgReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DigiSevaPgReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
