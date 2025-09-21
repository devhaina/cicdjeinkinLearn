import { Injectable } from '@angular/core';
import { ApiService } from '../../api.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TransactionLimitConfigService {

  constructor(private apiservice: ApiService) { }
  
    search(payload: any): Observable<any> {
      return this.apiservice.get(`TransactionLimitConfig?partnerCode=${payload.userCode}&limitType=${payload.limitType}&serviceId=${payload.serviceId}`);
    }
  
    save(payload: any): Observable<any> {
      return this.apiservice.postWithHeader("TransactionLimitConfig", payload);
    }

    getServicesForLimitConfig(limitType: number): Observable<any> {
      return this.apiservice.get(`TransactionLimitConfig/GetServicesForLimitConfig?limitType=${limitType}`);
    }
}
