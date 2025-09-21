import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IaepsComponent } from './iaeps.component';

describe('IaepsComponent', () => {
  let component: IaepsComponent;
  let fixture: ComponentFixture<IaepsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IaepsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IaepsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
