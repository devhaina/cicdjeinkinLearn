import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class BBPSService {

  constructor(private apiservice: ApiService) {

  }

  getBillerCategory(outletId:any) {
    return this.apiservice.get('InstantPay/BillerCategory?OutletId='+outletId);
  }

  getBillerByCategory(categoryKey: any,outletId:any) {
    return this.apiservice.get('InstantPay/BillerList?categoryKey='+categoryKey+'&OutletId='+outletId);
  }

  getBillerDetails(billerId:any,OutletId:any){
    return this.apiservice.get('InstantPay/BillerDetails?billerId='+billerId+'&OutletId='+OutletId);
  }

  fetchBill(payload:any){
    return this.apiservice.postWithHeader('InstantPay/BBPS_BillFetch',payload);
  }

  payBill(payload:any){
    return this.apiservice.postWithHeader('InstantPay/BBPS_BillFetch',payload);
  }

}
