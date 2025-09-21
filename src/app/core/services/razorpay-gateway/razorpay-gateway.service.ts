import { Injectable } from '@angular/core';
import { ApiService } from '../api.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RazorpayGatewayService {

  constructor(private apiservice: ApiService) { }

  createOrder(amount: number, userId: number): Observable<any> {
    let payload = {
      amount: amount,
      userId: userId
    }

    return this.apiservice.postWithHeader("Razorpay/CreateOrder", payload);

  }

  initiateRazorpayGateway(payload : any): Observable<any> {
    return this.apiservice.postWithHeader("Razorpay/PGTransaction", payload);

  }

  updatePGTransaction(payload : any): Observable<any> {
    return this.apiservice.postWithHeader("Razorpay/UpdatePGTransaction", payload);

  }

  getRazorpayTransactionDetail(payload : any): Observable<any> {
    return this.apiservice.get("Razorpay/GetRazorpayTransactionDetail", payload);

  }

  manualUpdateRazorpayTransaction(payload : any): Observable<any> {
    return this.apiservice.postWithHeader("Razorpay/ManualUpdateRazorpayTransaction", payload);

  }

  updatePayoutStatus(txnId : any): Observable<any> {
    return this.apiservice.get('Razorpay/UpdatePayoutStatus?TransactionId=' + txnId);

  }
}
