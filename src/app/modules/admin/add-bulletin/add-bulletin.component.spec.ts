import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddBulletinComponent } from './add-bulletin.component';

describe('AddBulletinComponent', () => {
  let component: AddBulletinComponent;
  let fixture: ComponentFixture<AddBulletinComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddBulletinComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddBulletinComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
