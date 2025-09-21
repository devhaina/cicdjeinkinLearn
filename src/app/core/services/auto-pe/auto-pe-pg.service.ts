import { Injectable } from '@angular/core';
import { ApiService } from '../api.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AutoPePgService {

  constructor(private apiservice: ApiService) { }
    
      initiatePayment(payload: any): Observable<any> {
        return this.apiservice.postWithHeader("AutoPe/InitiatePayment", payload);
      }

      getPgInitiateInfo(initiateId: any): Observable<any> {
        return this.apiservice.get("AutoPe/InitiateInfo?initiateId="+ initiateId);
      }
}
