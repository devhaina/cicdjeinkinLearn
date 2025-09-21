import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyAgreementComponent } from './my-agreement.component';

describe('MyAgreementComponent', () => {
  let component: MyAgreementComponent;
  let fixture: ComponentFixture<MyAgreementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MyAgreementComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyAgreementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
