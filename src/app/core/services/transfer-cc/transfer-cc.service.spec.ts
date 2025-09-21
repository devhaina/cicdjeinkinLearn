import { TestBed } from '@angular/core/testing';

import { TransferCcService } from './transfer-cc.service';

describe('TransferCcService', () => {
  let service: TransferCcService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TransferCcService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
