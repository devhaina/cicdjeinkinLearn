import { TestBed } from '@angular/core/testing';

import { InstantpayPpiService } from './instantpay-ppi.service';

describe('InstantpayPpiService', () => {
  let service: InstantpayPpiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(InstantpayPpiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
