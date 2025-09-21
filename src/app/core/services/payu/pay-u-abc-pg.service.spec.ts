import { TestBed } from '@angular/core/testing';

import { PayUAbcPgService } from './pay-u-abc-pg.service';

describe('PayUAbcPgService', () => {
  let service: PayUAbcPgService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PayUAbcPgService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
