import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MswipePaymentGatewayComponent } from './mswipe-payment-gateway.component';

describe('MswipePaymentGatewayComponent', () => {
  let component: MswipePaymentGatewayComponent;
  let fixture: ComponentFixture<MswipePaymentGatewayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MswipePaymentGatewayComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MswipePaymentGatewayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
