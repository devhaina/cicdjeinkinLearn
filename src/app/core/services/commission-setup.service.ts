import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class CommissionSetUpService {

    constructor(private apiservice: ApiService) {
    }
  
    getCommissionList(payload: any) {
      return this.apiservice.postWithHeader('ServiceSetupComm/ListServiceSetupChargeComm', payload);
    }

    updateServiceCommission(payload:any){
        return this.apiservice.postWithHeader('ServiceSetupComm/AddModifyServiceSetupChargeComm', payload);
    }

    getServiceSetupChargeComm(payload:any){
      return this.apiservice.postWithHeader('ServiceSetupComm/GetServiceSetupChargeComm', payload);
    }

     getDMTPayoutServiceSetupChargeComm(payload:any){
      return this.apiservice.postWithHeader('ServiceSetupComm/GetDmtPayourServiceSetupChargeComm', payload);
    }


    
}