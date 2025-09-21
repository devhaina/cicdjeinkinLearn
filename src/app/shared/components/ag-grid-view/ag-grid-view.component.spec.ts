import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AgGridViewComponent } from './ag-grid-view.component';

describe('AgGridViewComponent', () => {
  let component: AgGridViewComponent;
  let fixture: ComponentFixture<AgGridViewComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AgGridViewComponent]
    });
    fixture = TestBed.createComponent(AgGridViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
