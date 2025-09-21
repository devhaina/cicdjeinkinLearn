import { TestBed } from '@angular/core/testing';

import { AutoPePgService } from './auto-pe-pg.service';

describe('AutoPePgService', () => {
  let service: AutoPePgService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AutoPePgService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
