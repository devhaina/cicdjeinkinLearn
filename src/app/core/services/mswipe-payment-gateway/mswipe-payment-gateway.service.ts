import { Injectable } from '@angular/core';
import { ApiService } from '../api.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class MswipePaymentGatewayService {

  constructor(private apiservice: ApiService) { }
  
    initiatePayment(payload: any): Observable<any> {
      return this.apiservice.postWithHeader("MSwipePg/InitiatePayment", payload);
    }

    checkTransaction(payload: any): Observable<any> {
      return this.apiservice.get("MSwipePg/CheckTransaction", payload);
    }

    manualUpdateRazorpayTransaction(payload: any): Observable<any> {
      return this.apiservice.postWithHeader("MSwipePg/ManualUpdateRazorpayTransaction", payload);
    }
}
