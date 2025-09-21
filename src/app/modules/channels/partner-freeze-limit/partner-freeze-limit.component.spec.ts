import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PartnerFreezeLimitComponent } from './partner-freeze-limit.component';

describe('PartnerFreezeLimitComponent', () => {
  let component: PartnerFreezeLimitComponent;
  let fixture: ComponentFixture<PartnerFreezeLimitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PartnerFreezeLimitComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PartnerFreezeLimitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
