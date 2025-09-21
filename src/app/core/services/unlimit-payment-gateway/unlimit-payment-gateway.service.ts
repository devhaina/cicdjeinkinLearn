import { Injectable } from '@angular/core';
import { ApiService } from '../api.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UnlimitPaymentGatewayService {

  constructor(private apiservice: ApiService) { }

  initiatePayment(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("UnlimitPg/InitiatePayment", payload);
  }

  initiateFtPayment(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("UnlimitPg/InitiateFtPayment", payload);
  }
}
