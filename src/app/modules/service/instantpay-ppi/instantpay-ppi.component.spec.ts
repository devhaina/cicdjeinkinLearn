import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InstantpayPpiComponent } from './instantpay-ppi.component';

describe('InstantpayPpiComponent', () => {
  let component: InstantpayPpiComponent;
  let fixture: ComponentFixture<InstantpayPpiComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InstantpayPpiComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InstantpayPpiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
