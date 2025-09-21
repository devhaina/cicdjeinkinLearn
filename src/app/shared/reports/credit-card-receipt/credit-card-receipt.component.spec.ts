import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreditCardReceiptComponent } from './credit-card-receipt.component';

describe('CreditCardReceiptComponent', () => {
  let component: CreditCardReceiptComponent;
  let fixture: ComponentFixture<CreditCardReceiptComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreditCardReceiptComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreditCardReceiptComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
