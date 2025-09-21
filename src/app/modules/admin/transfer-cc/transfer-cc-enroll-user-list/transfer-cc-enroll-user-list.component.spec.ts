import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransferCcEnrollUserListComponent } from './transfer-cc-enroll-user-list.component';

describe('TransferCcEnrollUserListComponent', () => {
  let component: TransferCcEnrollUserListComponent;
  let fixture: ComponentFixture<TransferCcEnrollUserListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransferCcEnrollUserListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransferCcEnrollUserListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
