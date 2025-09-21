import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EasebuzzPgResponseComponent } from './easebuzz-pg-response.component';

describe('EasebuzzPgResponseComponent', () => {
  let component: EasebuzzPgResponseComponent;
  let fixture: ComponentFixture<EasebuzzPgResponseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EasebuzzPgResponseComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EasebuzzPgResponseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
