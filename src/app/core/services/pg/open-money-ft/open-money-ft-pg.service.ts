import { Injectable } from '@angular/core';
import { ApiService } from '../../api.service';
import { Observable } from 'rxjs/internal/Observable';

@Injectable({
  providedIn: 'root'
})
export class OpenMoneyFtPgService {

  constructor(private apiservice: ApiService) { }

  initiateFtPayment(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("OpenMoneyFtPg/InitiatePayment", payload);
  }
}
