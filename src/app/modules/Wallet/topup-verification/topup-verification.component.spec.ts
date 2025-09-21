import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopupVerificationComponent } from './topup-verification.component';

describe('TopupVerificationComponent', () => {
  let component: TopupVerificationComponent;
  let fixture: ComponentFixture<TopupVerificationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TopupVerificationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TopupVerificationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
