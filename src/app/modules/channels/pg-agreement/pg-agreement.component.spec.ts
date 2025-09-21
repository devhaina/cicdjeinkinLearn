import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PgAgreementComponent } from './pg-agreement.component';

describe('PgAgreementComponent', () => {
  let component: PgAgreementComponent;
  let fixture: ComponentFixture<PgAgreementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PgAgreementComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PgAgreementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
