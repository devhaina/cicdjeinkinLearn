import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InstantpayCreditCardPaymentComponent } from './instantpay-credit-card-payment.component';

describe('InstantpayCreditCardPaymentComponent', () => {
  let component: InstantpayCreditCardPaymentComponent;
  let fixture: ComponentFixture<InstantpayCreditCardPaymentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InstantpayCreditCardPaymentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InstantpayCreditCardPaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
