import { TestBed } from '@angular/core/testing';

import { RunPaisaPgService } from './run-paisa-pg.service';

describe('RunPaisaPgService', () => {
  let service: RunPaisaPgService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RunPaisaPgService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
