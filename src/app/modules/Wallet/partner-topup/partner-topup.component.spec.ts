import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartnerTopupComponent } from './partner-topup.component';

describe('PartnerTopupComponent', () => {
  let component: PartnerTopupComponent;
  let fixture: ComponentFixture<PartnerTopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PartnerTopupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PartnerTopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
