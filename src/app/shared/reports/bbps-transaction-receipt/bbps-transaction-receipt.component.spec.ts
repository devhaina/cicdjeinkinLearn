import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BbpsTransactionReceiptComponent } from './bbps-transaction-receipt.component';

describe('BbpsTransactionReceiptComponent', () => {
  let component: BbpsTransactionReceiptComponent;
  let fixture: ComponentFixture<BbpsTransactionReceiptComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BbpsTransactionReceiptComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BbpsTransactionReceiptComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
