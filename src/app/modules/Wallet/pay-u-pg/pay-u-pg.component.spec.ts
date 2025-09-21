import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayUPgComponent } from './pay-u-pg.component';

describe('PayUPgComponent', () => {
  let component: PayUPgComponent;
  let fixture: ComponentFixture<PayUPgComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PayUPgComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PayUPgComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
