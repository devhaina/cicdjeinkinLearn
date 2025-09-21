import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ActiveDeactiveServiceComponent } from './active-deactive-service.component';

describe('ActiveDeactiveServiceComponent', () => {
  let component: ActiveDeactiveServiceComponent;
  let fixture: ComponentFixture<ActiveDeactiveServiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ActiveDeactiveServiceComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ActiveDeactiveServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
