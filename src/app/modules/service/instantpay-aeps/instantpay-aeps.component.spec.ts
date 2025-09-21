import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InstantpayAepsComponent } from './instantpay-aeps.component';

describe('InstantpayAepsComponent', () => {
  let component: InstantpayAepsComponent;
  let fixture: ComponentFixture<InstantpayAepsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InstantpayAepsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InstantpayAepsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
