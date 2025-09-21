import { TestBed } from '@angular/core/testing';

import { OpenMoneyFtPgService } from './open-money-ft-pg.service';

describe('OpenMoneyFtPgService', () => {
  let service: OpenMoneyFtPgService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(OpenMoneyFtPgService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
