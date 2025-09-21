import { TestBed } from '@angular/core/testing';

import { GoPayPgService } from './go-pay-pg.service';

describe('GoPayPgService', () => {
  let service: GoPayPgService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GoPayPgService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
