import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayUAbcPaymentGatewayComponent } from './pay-u-abc-payment-gateway.component';

describe('PayUAbcPaymentGatewayComponent', () => {
  let component: PayUAbcPaymentGatewayComponent;
  let fixture: ComponentFixture<PayUAbcPaymentGatewayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PayUAbcPaymentGatewayComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PayUAbcPaymentGatewayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
