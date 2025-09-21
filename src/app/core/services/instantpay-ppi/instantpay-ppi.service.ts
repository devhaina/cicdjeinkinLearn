import { Injectable } from '@angular/core';
import { ApiService } from '../api.service';

@Injectable({
  providedIn: 'root'
})
export class InstantpayPpiService {

  constructor(private apiservice: ApiService) { }

  GetIRemitterDetails(payload: any) {
    return this.apiservice.postWithHeader("InstantPayDomesticPpi/GetRemitterDetails",payload);
  }

  addIRemitter(payload: any) {
    return this.apiservice.postWithHeader('InstantPayDomesticPpi/RemitterReg', payload)
  }

  IBeneReg(payload: any) {
    return this.apiservice.postWithHeader('InstantPayDomesticPpi/BeneRegistration', payload)
  }
  IBeneDelete(payload: any) {
    return this.apiservice.postWithHeader('InstantPayDomesticPpi/DeleteBene', payload)
  }

  remitterRegistrationVerify(payload: any) {
    return this.apiservice.postWithHeader('InstantPayDomesticPpi/RemitterRegistrationVerify', payload)
  }

  verifyBeneRegistration(payload: any) {
    return this.apiservice.postWithHeader('InstantPayDomesticPpi/VerifyBeneRegistration', payload)
  }

  verifyBeneDelete(payload: any) {
    return this.apiservice.postWithHeader('InstantPayDomesticPpi/VerifyBeneDelete', payload)
  }

  IBankList() {
    return this.apiservice.get('InstantPayDomesticPpi/BankList');
  }

  instantPayRemitterKyc(payload: any) {
    return this.apiservice.postWithHeader('InstantPayDomesticPpi/InstantPayRemitterKyc', payload)
  }

  sendIPayTransactionOTP(payload: any) {
    return this.apiservice.postWithHeader('InstantPayDomesticPpi/SendIPayTransactionOTP', payload)
  }
}
