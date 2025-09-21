import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UnlimitFtPaymentGatewayComponent } from './unlimit-ft-payment-gateway.component';

describe('UnlimitFtPaymentGatewayComponent', () => {
  let component: UnlimitFtPaymentGatewayComponent;
  let fixture: ComponentFixture<UnlimitFtPaymentGatewayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UnlimitFtPaymentGatewayComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UnlimitFtPaymentGatewayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
