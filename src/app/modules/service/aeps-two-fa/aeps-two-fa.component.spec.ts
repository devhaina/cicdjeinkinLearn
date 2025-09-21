import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AepsTwoFaComponent } from './aeps-two-fa.component';

describe('AepsTwoFaComponent', () => {
  let component: AepsTwoFaComponent;
  let fixture: ComponentFixture<AepsTwoFaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AepsTwoFaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AepsTwoFaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
