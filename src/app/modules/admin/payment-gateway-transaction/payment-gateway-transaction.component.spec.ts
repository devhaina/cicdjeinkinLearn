import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentGatewayTransactionComponent } from './payment-gateway-transaction.component';

describe('PaymentGatewayTransactionComponent', () => {
  let component: PaymentGatewayTransactionComponent;
  let fixture: ComponentFixture<PaymentGatewayTransactionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PaymentGatewayTransactionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentGatewayTransactionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
