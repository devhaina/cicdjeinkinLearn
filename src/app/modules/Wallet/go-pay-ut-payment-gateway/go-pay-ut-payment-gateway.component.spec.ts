import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoPayUtPaymentGatewayComponent } from './go-pay-ut-payment-gateway.component';

describe('GoPayUtPaymentGatewayComponent', () => {
  let component: GoPayUtPaymentGatewayComponent;
  let fixture: ComponentFixture<GoPayUtPaymentGatewayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GoPayUtPaymentGatewayComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GoPayUtPaymentGatewayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
