import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DmtTransactionReceiptComponent } from './dmt-transaction-receipt.component';

describe('DmtTransactionReceiptComponent', () => {
  let component: DmtTransactionReceiptComponent;
  let fixture: ComponentFixture<DmtTransactionReceiptComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DmtTransactionReceiptComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DmtTransactionReceiptComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
