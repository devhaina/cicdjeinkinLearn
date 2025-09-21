import { Injectable } from '@angular/core';
import { ApiService } from '../api.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class GoPayPgService {

  constructor(private apiservice: ApiService) { }
    
      initiatePayment(payload: any): Observable<any> {
        return this.apiservice.postWithHeader("GoPayPG/InitiatePayment", payload);
      }

      initiateUtPayment(payload: any): Observable<any> {
        return this.apiservice.postWithHeader("GoPayPG/InitiateUtPayment", payload);
      }
}
