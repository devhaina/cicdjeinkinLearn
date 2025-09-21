import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewTopupRequestComponent } from './new-topup-request.component';

describe('NewTopupRequestComponent', () => {
  let component: NewTopupRequestComponent;
  let fixture: ComponentFixture<NewTopupRequestComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NewTopupRequestComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewTopupRequestComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
