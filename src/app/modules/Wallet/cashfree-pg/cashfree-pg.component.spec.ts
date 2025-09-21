import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CashfreePgComponent } from './cashfree-pg.component';

describe('CashfreePgComponent', () => {
  let component: CashfreePgComponent;
  let fixture: ComponentFixture<CashfreePgComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CashfreePgComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CashfreePgComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
