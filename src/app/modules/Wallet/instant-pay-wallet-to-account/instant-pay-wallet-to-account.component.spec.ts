import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InstantPayWalletToAccountComponent } from './instant-pay-wallet-to-account.component';

describe('InstantPayWalletToAccountComponent', () => {
  let component: InstantPayWalletToAccountComponent;
  let fixture: ComponentFixture<InstantPayWalletToAccountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InstantPayWalletToAccountComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InstantPayWalletToAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
