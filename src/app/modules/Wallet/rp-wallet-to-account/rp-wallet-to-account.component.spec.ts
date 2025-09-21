import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RpWalletToAccountComponent } from './rp-wallet-to-account.component';

describe('RpWalletToAccountComponent', () => {
  let component: RpWalletToAccountComponent;
  let fixture: ComponentFixture<RpWalletToAccountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ RpWalletToAccountComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RpWalletToAccountComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
