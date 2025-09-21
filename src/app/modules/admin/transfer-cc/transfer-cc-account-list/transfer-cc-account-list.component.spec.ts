import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransferCcAccountListComponent } from './transfer-cc-account-list.component';

describe('TransferCcAccountListComponent', () => {
  let component: TransferCcAccountListComponent;
  let fixture: ComponentFixture<TransferCcAccountListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransferCcAccountListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransferCcAccountListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
