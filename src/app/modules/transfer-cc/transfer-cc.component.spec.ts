import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransferCcComponent } from './transfer-cc.component';

describe('TransferCcComponent', () => {
  let component: TransferCcComponent;
  let fixture: ComponentFixture<TransferCcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransferCcComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransferCcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
