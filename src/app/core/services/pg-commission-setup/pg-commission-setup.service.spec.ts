import { TestBed } from '@angular/core/testing';

import { PgCommissionSetupService } from './pg-commission-setup.service';

describe('PgCommissionSetupService', () => {
  let service: PgCommissionSetupService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PgCommissionSetupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
