import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BharatConnectTxnReceiptComponent } from './bharat-connect-txn-receipt.component';

describe('BharatConnectTxnReceiptComponent', () => {
  let component: BharatConnectTxnReceiptComponent;
  let fixture: ComponentFixture<BharatConnectTxnReceiptComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BharatConnectTxnReceiptComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BharatConnectTxnReceiptComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
