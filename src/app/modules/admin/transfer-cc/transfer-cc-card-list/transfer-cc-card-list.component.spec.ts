import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransferCcCardListComponent } from './transfer-cc-card-list.component';

describe('TransferCcCardListComponent', () => {
  let component: TransferCcCardListComponent;
  let fixture: ComponentFixture<TransferCcCardListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransferCcCardListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransferCcCardListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
