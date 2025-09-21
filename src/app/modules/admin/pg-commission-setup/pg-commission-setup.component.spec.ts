import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PgCommissionSetupComponent } from './pg-commission-setup.component';

describe('PgCommissionSetupComponent', () => {
  let component: PgCommissionSetupComponent;
  let fixture: ComponentFixture<PgCommissionSetupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PgCommissionSetupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PgCommissionSetupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
