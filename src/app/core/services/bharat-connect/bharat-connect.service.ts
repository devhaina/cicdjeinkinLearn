import { Injectable } from '@angular/core';
import { ApiService } from '../api.service';

@Injectable({
  providedIn: 'root'
})
export class BharatConnectService {

  constructor(private apiservice: ApiService) { }

  getBillerCategory() {
    return this.apiservice.get('BharatConnect/BillerCategory');
  }

  getBillerByCategory(categoryKey: any) {
    return this.apiservice.get('BharatConnect/BillerList?categoryKey='+categoryKey);
  }

  getBillerInfo(payload: any) {
    return this.apiservice.post('BharatConnect/BillerInfo', payload);
  }

  fetchBill(payload:any){
    return this.apiservice.postWithHeader('BharatConnect/BillFetch',payload);
  }

  registerComplaint(payload:any){
    return this.apiservice.postWithHeader('BharatConnect/RegisterComplaint',payload);
  }

  trackComplaint(payload:any){
    return this.apiservice.postWithHeader('BharatConnect/TrackComplaint',payload);
  }

  trackTransactionAsync(payload:any){
    return this.apiservice.postWithHeader('BharatConnect/TrackTransactionAsync',payload);
  }
}
