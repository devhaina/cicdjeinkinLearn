import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ServiceCommissionComponent } from './service-commission.component';

describe('ServiceCommissionComponent', () => {
  let component: ServiceCommissionComponent;
  let fixture: ComponentFixture<ServiceCommissionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ServiceCommissionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ServiceCommissionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
