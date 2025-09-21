import { TestBed } from '@angular/core/testing';

import { RazorpayGatewayService } from './razorpay-gateway.service';

describe('RazorpayGatewayService', () => {
  let service: RazorpayGatewayService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RazorpayGatewayService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
