import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoPayWalletToAccountComponent } from './go-pay-wallet-to-account.component';

describe('GoPayWalletToAccountComponent', () => {
  let component: GoPayWalletToAccountComponent;
  let fixture: ComponentFixture<GoPayWalletToAccountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GoPayWalletToAccountComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GoPayWalletToAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
