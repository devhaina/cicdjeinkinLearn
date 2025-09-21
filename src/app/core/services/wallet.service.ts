import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class WalletService {

  constructor(private api: ApiService) { }

  partnerTopupWithdrawal(topupDetail:any){
    return this.api.postWithHeader('PartnerTopup/Partnertopup',topupDetail);
  }

  partnerTopupRequest(requestDetail:any){
    return this.api.postWithHeader('PartnerTopup/PartnerTopupRequest',requestDetail);
  }

  partnerTopupList(payload:any){
    return this.api.postWithHeader('PartnerTopup/PartnerTopupList',payload);
  }

  partnerTopupVerification(payload:any){
    return this.api.postWithHeader('PartnerTopup/PartnerTopupUpdate',payload);
  }

  addNewTransaction(payload:any){
    return this.api.postWithHeader('Transaction/TransactionNew',payload);
  }

}
