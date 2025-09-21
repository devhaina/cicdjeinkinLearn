import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BranchxCreditCardPaymentComponent } from './branchx-credit-card-payment.component';

describe('BranchxCreditCardPaymentComponent', () => {
  let component: BranchxCreditCardPaymentComponent;
  let fixture: ComponentFixture<BranchxCreditCardPaymentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BranchxCreditCardPaymentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BranchxCreditCardPaymentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
