import { TestBed } from '@angular/core/testing';

import { MswipePaymentGatewayService } from './mswipe-payment-gateway.service';

describe('MswipePaymentGatewayService', () => {
  let service: MswipePaymentGatewayService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MswipePaymentGatewayService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
