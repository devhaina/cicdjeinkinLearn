import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangePartnerParentComponent } from './change-partner-parent.component';

describe('ChangePartnerParentComponent', () => {
  let component: ChangePartnerParentComponent;
  let fixture: ComponentFixture<ChangePartnerParentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ChangePartnerParentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChangePartnerParentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
