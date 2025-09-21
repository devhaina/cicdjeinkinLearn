import { TestBed } from '@angular/core/testing';

import { TransactionLimitConfigService } from './transaction-limit-config.service';

describe('TransactionLimitConfigService', () => {
  let service: TransactionLimitConfigService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TransactionLimitConfigService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
