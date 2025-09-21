import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartnerVerificationComponent } from './partner-verification.component';

describe('PartnerVerificationComponent', () => {
  let component: PartnerVerificationComponent;
  let fixture: ComponentFixture<PartnerVerificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PartnerVerificationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PartnerVerificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
