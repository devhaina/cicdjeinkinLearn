import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoPeLandingComponent } from './auto-pe-landing.component';

describe('AutoPeLandingComponent', () => {
  let component: AutoPeLandingComponent;
  let fixture: ComponentFixture<AutoPeLandingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AutoPeLandingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AutoPeLandingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
