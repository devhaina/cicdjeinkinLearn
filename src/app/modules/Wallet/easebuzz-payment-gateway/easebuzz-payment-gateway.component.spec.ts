import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EasebuzzPaymentGatewayComponent } from './easebuzz-payment-gateway.component';

describe('EasebuzzPaymentGatewayComponent', () => {
  let component: EasebuzzPaymentGatewayComponent;
  let fixture: ComponentFixture<EasebuzzPaymentGatewayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EasebuzzPaymentGatewayComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EasebuzzPaymentGatewayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
