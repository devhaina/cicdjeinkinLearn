import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class TransactionsService {

  constructor(private apiservice: ApiService) { }

  newTransaction(payload: any) {
    return this.apiservice.postWithHeader('Transaction/TransactionNew', payload);
  }

  refundTransaction(payload: any) {
    return this.apiservice.postWithHeader('Transaction/TransactionRefund', payload);
  }

  cancelTransaction(payload: any) {
    return this.apiservice.postWithHeader('Transaction/TransactionCancel', payload);
  }

  listTransaction(payload: any) {
    return this.apiservice.postWithHeader('Transaction/TransactionList', payload);
  }

  updateTransaction(payload: any) {
    return this.apiservice.postWithHeader('Transaction/TransactionUpdate', payload);
  }

  listService(payload: any) {
    return this.apiservice.postWithHeader('Transaction/ServiceList', payload);
  }

  updateService(payload: any) {
    return this.apiservice.postWithHeader('Transaction/ServiceUpdate', payload);
  }

  searchSender(payload: any) {
    return this.apiservice.postWithHeader('DMT/ListSender', payload)
  }
  addSender(payload: any) {
    return this.apiservice.postWithHeader('DMT/SenderRegistration', payload)
  }
  addBene(payload: any) {
    return this.apiservice.postWithHeader('DMT/BeneRegistration', payload)
  }

  beneList(payload: any) {
    return this.apiservice.postWithHeader('DMT/ListSenderBene', payload)
  }

  //Paysprint-Start
  GetRemitterDetails(Mobile: any) {
    // return this.apiservice.get("PaySprint/GetRemitterDetails?Mobile=" + Mobile);
    return this.apiservice.get("PaySprintDMT/QueryRemitter?Mobile=" + Mobile);
  }

  queryRemitterEKYC(payload: any) {
    return this.apiservice.postWithHeader('PaySprintDMT/QueryRemitterEKYC', payload)
  }

  registerRemitter(payload: any) {
    return this.apiservice.postWithHeader('PaySprintDMT/RegisterRemitter', payload)
  }
  
  addRemitter(payload: any) {
    return this.apiservice.postWithHeader('PaySprint/RemitterReg', payload)
  }

  getBeneList(Mobile: any) {
    return this.apiservice.get('PaySprint/GetBeneDetails?Mobile=' + Mobile)
  }
  BeneReg(payload: any) {
    return this.apiservice.postWithHeader('PaySprint/BeneReg', payload)
  }
  BeneDelete(payload: any) {
    return this.apiservice.postWithHeader('PaySprint/BeneDelete', payload)
  }

  generateOTPForCCPayment(payload: any) {
    return this.apiservice.postWithHeader('PaySprint/CCGenerateOTP', payload)
  }
  refundCCOTP(payload: any) {
    return this.apiservice.postWithHeader('PaySprint/CCRefundOTP', payload)
  }
  claimCCRefund(payload: any) {
    return this.apiservice.postWithHeader('PaySprint/CCRefundTxn', payload)
  }
  statusEnquiry(txnId: any, TxnType: any) {
    return this.apiservice.get('PaySprint/StatusEnquiry?TransactionId=' + txnId + '&TxnType=' + TxnType)
  }
  refundOTP(payload: any) {
    return this.apiservice.postWithHeader('PaySprint/RefundOTP', payload)
  }

  claimRefund(payload: any) {
    return this.apiservice.postWithHeader('PaySprint/ClaimRefund', payload)
  }

  checkBranchXStatusEnquiry(txnId: any, serviceId:any) {
    return this.apiservice.get('PaySprint/BranchXStatusEnquiry?TransactionId=' + txnId+"&serviceId="+serviceId);
  }
  //Paysprint-End

  easeBuzzInitiatePaymentGateway(payload: any) {
    return this.apiservice.postWithHeader('EaseBuzzPG/NewPGTransaction', payload)
  }

  //AEPS
  ListTwoFactorAuth(payload: any) {
    return this.apiservice.postWithHeader('AEPS/ListTwoFactorAuth', payload)
  }

  AEPSCheckMerchantStatus(payload: any) {
    return this.apiservice.postWithHeader('AEPS/AEPSCheckMerchantStatus', payload)
  }

  FGPEKYCSendOTP(payload: any) {
    return this.apiservice.postWithHeader('AEPS/FGPEKYCSendOTP', payload)
  }

  FGPEKYCReSendOTP(payload: any) {
    return this.apiservice.postWithHeader('AEPS/FGPEKYCReSendOTP', payload)
  }

  FGPEKYCValidateOTP(payload: any) {
    return this.apiservice.postWithHeader('AEPS/FGPEKYCValidateOTP', payload)
  }

  FGPEKYCRegister(payload: any) {
    return this.apiservice.postWithHeader('AEPS/FGPEKYCRegister', payload)
  }

  FGPDaily2FA(payload: any) {
    return this.apiservice.postWithHeader('AEPS/AddModifyTwoFactorAuth', payload)
  }

  FGPBEMSEnquiry(payload: any) {
    return this.apiservice.postWithHeader('AEPS/BE_MSEnquiry', payload)
  }

  // InstantPay DMT
  GetIRemitterDetails(Mobile: any) {
    return this.apiservice.get("InstantPay/GetRemitterDetails?Mobile=" + Mobile);
  }

  addIRemitter(payload: any) {
    return this.apiservice.postWithHeader('InstantPay/RemitterReg', payload)
  }

  IBeneReg(payload: any) {
    return this.apiservice.postWithHeader('InstantPay/BeneRegistration', payload)
  }
  IBeneDelete(payload: any) {
    return this.apiservice.postWithHeader('InstantPay/DeleteBene', payload)
  }

  IOTPValidate(payload: any) {
    return this.apiservice.postWithHeader('InstantPay/ValidateOTP', payload)
  }

  verifyBeneRegistration(payload: any) {
    return this.apiservice.postWithHeader('InstantPay/VerifyBeneRegistration', payload)
  }

  verifyBeneDelete(payload: any) {
    return this.apiservice.postWithHeader('InstantPay/VerifyBeneDelete', payload)
  }

  IBankList() {
    return this.apiservice.get('InstantPay/BankList');
  }
  
  instantPayRemitterKyc(payload: any) {
    return this.apiservice.postWithHeader('InstantPay/InstantPayRemitterKyc', payload)
  }

  sendIPayTransactionOTP(payload: any) {
    return this.apiservice.postWithHeader('InstantPay/SendIPayTransactionOTP', payload)
  }

}
