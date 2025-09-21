import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UpdateComplaintComponent } from './reply-complaint.component';

describe('UpdateComplaintComponent', () => {
  let component: UpdateComplaintComponent;
  let fixture: ComponentFixture<UpdateComplaintComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UpdateComplaintComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UpdateComplaintComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
