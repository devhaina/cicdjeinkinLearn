import { Injectable } from '@angular/core';
import { ApiService } from '../api.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PayUAbcPgService {

  constructor(private apiservice: ApiService) { }

  initiatePayment(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("PayUAbcPg/InitiatePayment", payload);
  }
}
