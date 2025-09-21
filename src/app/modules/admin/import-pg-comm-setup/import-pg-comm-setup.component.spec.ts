import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImportPgCommSetupComponent } from './import-pg-comm-setup.component';

describe('ImportPgCommSetupComponent', () => {
  let component: ImportPgCommSetupComponent;
  let fixture: ComponentFixture<ImportPgCommSetupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ImportPgCommSetupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ImportPgCommSetupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
