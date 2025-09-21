import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoPePaymentGatewayComponent } from './auto-pe-payment-gateway.component';

describe('AutoPePaymentGatewayComponent', () => {
  let component: AutoPePaymentGatewayComponent;
  let fixture: ComponentFixture<AutoPePaymentGatewayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AutoPePaymentGatewayComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AutoPePaymentGatewayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
