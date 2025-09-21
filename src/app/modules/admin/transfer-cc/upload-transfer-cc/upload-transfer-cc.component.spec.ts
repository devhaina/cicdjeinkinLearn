import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadTransferCcComponent } from './upload-transfer-cc.component';

describe('UploadTransferCcComponent', () => {
  let component: UploadTransferCcComponent;
  let fixture: ComponentFixture<UploadTransferCcComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ UploadTransferCcComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UploadTransferCcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
