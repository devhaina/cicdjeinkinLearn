import { ComponentFixture, TestBed } from '@angular/core/testing';
import { WalletToAccountTransactionReceiptComponent } from './wallet-to-account-transaction-receipt.component';

describe('WalletToAccountTransactionReceiptComponent', () => {
  let component: WalletToAccountTransactionReceiptComponent;
  let fixture: ComponentFixture<WalletToAccountTransactionReceiptComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WalletToAccountTransactionReceiptComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WalletToAccountTransactionReceiptComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
