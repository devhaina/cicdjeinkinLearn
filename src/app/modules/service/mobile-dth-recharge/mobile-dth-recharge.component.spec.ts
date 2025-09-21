import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MobileDthRechargeComponent } from './mobile-dth-recharge.component';

describe('MobileDthRechargeComponent', () => {
  let component: MobileDthRechargeComponent;
  let fixture: ComponentFixture<MobileDthRechargeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MobileDthRechargeComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MobileDthRechargeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
