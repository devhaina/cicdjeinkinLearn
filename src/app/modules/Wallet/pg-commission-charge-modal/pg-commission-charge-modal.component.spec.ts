import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PgCommissionChargeModalComponent } from './pg-commission-charge-modal.component';

describe('PgCommissionChargeModalComponent', () => {
  let component: PgCommissionChargeModalComponent;
  let fixture: ComponentFixture<PgCommissionChargeModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PgCommissionChargeModalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PgCommissionChargeModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
