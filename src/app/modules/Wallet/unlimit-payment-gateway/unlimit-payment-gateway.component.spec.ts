import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnlimitPaymentGatewayComponent } from './unlimit-payment-gateway.component';

describe('UnlimitPaymentGatewayComponent', () => {
  let component: UnlimitPaymentGatewayComponent;
  let fixture: ComponentFixture<UnlimitPaymentGatewayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UnlimitPaymentGatewayComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnlimitPaymentGatewayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
