import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IaepsTwoFaComponent } from './iaeps-two-fa.component';

describe('IaepsTwoFaComponent', () => {
  let component: IaepsTwoFaComponent;
  let fixture: ComponentFixture<IaepsTwoFaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IaepsTwoFaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IaepsTwoFaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
