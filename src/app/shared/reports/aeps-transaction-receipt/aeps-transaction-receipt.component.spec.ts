import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AepsTransactionReceiptComponent } from './aeps-transaction-receipt.component';

describe('AepsTransactionReceiptComponent', () => {
  let component: AepsTransactionReceiptComponent;
  let fixture: ComponentFixture<AepsTransactionReceiptComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AepsTransactionReceiptComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AepsTransactionReceiptComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
