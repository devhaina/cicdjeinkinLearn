import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BharatConnectComponent } from './bharat-connect.component';

describe('BharatConnectComponent', () => {
  let component: BharatConnectComponent;
  let fixture: ComponentFixture<BharatConnectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BharatConnectComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BharatConnectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
