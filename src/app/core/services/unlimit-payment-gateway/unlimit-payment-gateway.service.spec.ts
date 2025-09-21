import { TestBed } from '@angular/core/testing';

import { UnlimitPaymentGatewayService } from './unlimit-payment-gateway.service';

describe('UnlimitPaymentGatewayService', () => {
  let service: UnlimitPaymentGatewayService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UnlimitPaymentGatewayService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
