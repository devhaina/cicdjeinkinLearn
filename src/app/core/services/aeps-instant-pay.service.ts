import { Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { locales } from 'moment';

@Injectable({
  providedIn: 'root',
})
export class AepsInstantPayService {
  constructor(private apiservice: ApiService) {}

  AEPSOutletEkycInitiate(payload: any) {
    return this.apiservice.postWithHeader(
      'AepsInstantPay/OutletEkycInitiate',
      payload
    );
  }

  AEPSOutletEkycValidate(payload: any) {
    return this.apiservice.postWithHeader(
      'AepsInstantPay/OutletEkycValidate',
      payload
    );
  }

  GetOnboardUserDetails(Mobile: any) {
    return this.apiservice.get(
      'AepsInstantPay/GetAEPSOnboardingUserByMobile/' + Mobile
    );
  }

  SaveAEPSOnboardUser(payload: any, outletId: number) {
    return this.apiservice.postWithHeader(
      'AepsInstantPay/CreateAEPSOnboardingUser?OutletId=' + outletId,
      payload
    );
  }

  checkOutletLoginStatus(payload: any, outletId: number) {
    return this.apiservice.postWithAEPSHeader(
      'AepsInstantPay/OutletLoginStatus?OutletId=' + outletId,
      payload,
      outletId
    );
  }

  OutletLogin(payload: any, outletId: number) {
    return this.apiservice.postWithAEPSHeader(
      'AepsInstantPay/OutletLogin?OutletId=' + outletId,
      payload,
      outletId
    );
  }

  AEPSBankList(outletId: number) {
    return this.apiservice.get('AepsInstantPay/BankList?OutletId=' + outletId);
  }

  BalanceInquiryMiniStatement(payload: any, outletId: number, service: string = 'BE') {
    if (service === 'BE') {
      return this.apiservice.postWithAEPSHeader(
        'AepsInstantPay/BalanceInquiry?OutletId=' + outletId,
        payload,
        outletId
      );
    } else {
      return this.apiservice.postWithAEPSHeader(
        'AepsInstantPay/MiniStatement?OutletId=' + outletId,
        payload,
        outletId
      );
    }
  }

  AEPSCashWithdrawal(payload: any, outletId: number) {
    return this.apiservice.postWithAEPSHeader(
      'AepsInstantPay/CashWithdrawal?OutletId=' + outletId,
      payload,
      outletId
    );
  }

}
