import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopupWithdrawalComponent } from './topup-withdrawal.component';

describe('TopupWithdrawalComponent', () => {
  let component: TopupWithdrawalComponent;
  let fixture: ComponentFixture<TopupWithdrawalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TopupWithdrawalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TopupWithdrawalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
