import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AggregatorBalanceComponent } from './aggregator-balance.component';

describe('AggregatorBalanceComponent', () => {
  let component: AggregatorBalanceComponent;
  let fixture: ComponentFixture<AggregatorBalanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AggregatorBalanceComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AggregatorBalanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
