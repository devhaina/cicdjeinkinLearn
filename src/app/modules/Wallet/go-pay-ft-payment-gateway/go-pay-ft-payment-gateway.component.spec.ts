import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoPayFtPaymentGatewayComponent } from './go-pay-ft-payment-gateway.component';

describe('GoPayFtPaymentGatewayComponent', () => {
  let component: GoPayFtPaymentGatewayComponent;
  let fixture: ComponentFixture<GoPayFtPaymentGatewayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GoPayFtPaymentGatewayComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GoPayFtPaymentGatewayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
