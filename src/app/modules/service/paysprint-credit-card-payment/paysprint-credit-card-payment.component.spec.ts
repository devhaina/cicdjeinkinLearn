import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaySprintCreditCardPaymentComponent } from './paysprint-credit-card-payment.component';

describe('PaySprintCreditCardPaymentComponent', () => {
  let component: PaySprintCreditCardPaymentComponent;
  let fixture: ComponentFixture<PaySprintCreditCardPaymentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PaySprintCreditCardPaymentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaySprintCreditCardPaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
