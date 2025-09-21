import { TestBed } from '@angular/core/testing';

import { CashfreePgService } from './cashfree-pg.service';

describe('CashfreePgService', () => {
  let service: CashfreePgService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CashfreePgService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
