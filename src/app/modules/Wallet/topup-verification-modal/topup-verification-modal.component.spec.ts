import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopupVerificationModalComponent } from './topup-verification-modal.component';

describe('TopupVarificationModalComponent', () => {
  let component: TopupVerificationModalComponent;
  let fixture: ComponentFixture<TopupVerificationModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TopupVerificationModalComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TopupVerificationModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
