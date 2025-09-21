import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActionItemsAgGridComponent } from './action-items-ag-grid.component';

describe('ActionItemsAgGridComponent', () => {
  let component: ActionItemsAgGridComponent;
  let fixture: ComponentFixture<ActionItemsAgGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ActionItemsAgGridComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActionItemsAgGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
