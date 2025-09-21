import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpenMoneyFtPgComponent } from './open-money-ft-pg.component';

describe('OpenMoneyFtPgComponent', () => {
  let component: OpenMoneyFtPgComponent;
  let fixture: ComponentFixture<OpenMoneyFtPgComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OpenMoneyFtPgComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpenMoneyFtPgComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
