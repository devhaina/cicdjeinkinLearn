import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RazorpayGetewayComponent } from './razorpay-gateway.component';

describe('RazorpayGetewayComponent', () => {
  let component: RazorpayGetewayComponent;
  let fixture: ComponentFixture<RazorpayGetewayComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RazorpayGetewayComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RazorpayGetewayComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
