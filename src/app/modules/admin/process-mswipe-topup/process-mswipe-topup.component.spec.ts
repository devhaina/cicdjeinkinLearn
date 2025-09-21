import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProcessMswipeTopupComponent } from './process-mswipe-topup.component';

describe('ProcessMswipeTopupComponent', () => {
  let component: ProcessMswipeTopupComponent;
  let fixture: ComponentFixture<ProcessMswipeTopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ProcessMswipeTopupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProcessMswipeTopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
