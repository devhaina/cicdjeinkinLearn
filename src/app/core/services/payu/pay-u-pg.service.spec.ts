import { TestBed } from '@angular/core/testing';

import { PayUPgService } from './pay-u-pg.service';

describe('PayUPgService', () => {
  let service: PayUPgService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PayUPgService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
