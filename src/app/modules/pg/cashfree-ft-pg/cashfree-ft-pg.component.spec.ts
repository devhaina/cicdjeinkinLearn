import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CashfreeFtPgComponent } from './cashfree-ft-pg.component';

describe('CashfreeFtPgComponent', () => {
  let component: CashfreeFtPgComponent;
  let fixture: ComponentFixture<CashfreeFtPgComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CashfreeFtPgComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CashfreeFtPgComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
