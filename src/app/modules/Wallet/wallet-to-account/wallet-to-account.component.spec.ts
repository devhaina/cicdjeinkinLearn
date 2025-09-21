import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WalletToAccountComponent } from './wallet-to-account.component';

describe('WalletToAccountComponent', () => {
  let component: WalletToAccountComponent;
  let fixture: ComponentFixture<WalletToAccountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WalletToAccountComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WalletToAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
