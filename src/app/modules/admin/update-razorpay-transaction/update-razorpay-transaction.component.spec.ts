import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateRazorpayTransactionComponent } from './update-razorpay-transaction.component';

describe('UpdateRazorpayTransactionComponent', () => {
  let component: UpdateRazorpayTransactionComponent;
  let fixture: ComponentFixture<UpdateRazorpayTransactionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UpdateRazorpayTransactionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UpdateRazorpayTransactionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
