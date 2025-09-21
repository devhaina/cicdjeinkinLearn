import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BankTopupChargeComponent } from './bank-topup-charge.component';

describe('BankTopupChargeComponent', () => {
  let component: BankTopupChargeComponent;
  let fixture: ComponentFixture<BankTopupChargeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BankTopupChargeComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BankTopupChargeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
