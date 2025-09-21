import { TestBed } from '@angular/core/testing';

import { BharatConnectService } from './bharat-connect.service';

describe('BharatConnectService', () => {
  let service: BharatConnectService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BharatConnectService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
