import { Injectable } from '@angular/core';
import { ApiService } from '../api.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RunPaisaPgService {

  constructor(private apiservice: ApiService) { }

  initiatePayment(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("RunPaisaPG/InitiatePayment", payload);
  }

  orderStatusAsync(orderid: any): Observable<any> {
    return this.apiservice.get("RunPaisaPG/OrderStatusAsync?orderid=" + orderid);
  }
}
