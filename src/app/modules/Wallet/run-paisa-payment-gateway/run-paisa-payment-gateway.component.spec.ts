import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RunPaisaPaymentGatewayComponent } from './run-paisa-payment-gateway.component';

describe('RunPaisaPaymentGatewayComponent', () => {
  let component: RunPaisaPaymentGatewayComponent;
  let fixture: ComponentFixture<RunPaisaPaymentGatewayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RunPaisaPaymentGatewayComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RunPaisaPaymentGatewayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
