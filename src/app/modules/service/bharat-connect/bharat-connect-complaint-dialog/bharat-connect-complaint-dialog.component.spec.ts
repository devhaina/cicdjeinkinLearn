import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BharatConnectComplaintDialogComponent } from './bharat-connect-complaint-dialog.component';

describe('BharatConnectComplaintDialogComponent', () => {
  let component: BharatConnectComplaintDialogComponent;
  let fixture: ComponentFixture<BharatConnectComplaintDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BharatConnectComplaintDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BharatConnectComplaintDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
