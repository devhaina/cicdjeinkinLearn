import { Injectable } from '@angular/core';
import { ApiService } from '../api.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TransferCcService {

  constructor(private apiservice: ApiService) { }

  search(payload: any): Observable<any> {
    return this.apiservice.get("TransferCC/Search?partnerId=" + payload.partnerId + '&mobileNumber=' + payload.mobileNumber);
  }

  enroll(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("TransferCC/Enroll", payload);
  }

  getCardList(payload: any): Observable<any> {
    return this.apiservice.get("TransferCC/GetCardList?partnerId=" + payload.partnerId + '&enrollId=' + payload.enrollId);
  }

  addCard(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("TransferCC/AddCard", payload);
  }

  updateCard(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("TransferCC/UpdateCard", payload);
  }

  getAccountList(payload: any): Observable<any> {
    return this.apiservice.get(`TransferCC/GetAccountList?partnerId=${payload.partnerId}&enrollId=${payload.enrollId}&cardId=${payload.cardId}`);
  }

  addAccount(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("TransferCC/AddAccount", payload);
  }

  updateAccount(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("TransferCC/UpdateAccount", payload);
  }

  calculateCharge(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("TransferCC/CalculateCharge", payload);
  }

  initiateTransferCcTxn(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("TransferCC/InitiateTransferCcTxn", payload);
  }

  getCardsForAdmin(payload: any): Observable<any> {
    return this.apiservice.get(`TransferCC/GetCardsForAdmin?userCode=${payload.userCode}&fromDate=${payload.fromDate}&toDate=${payload.toDate}&status=${payload.status}&searchText=${payload.searchText}`);
  }

  verifyCard(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("TransferCC/VerifyCard", payload);
  }

  getTransferCcTxnById(transferCcTxnId: any): Observable<any> {
    return this.apiservice.get("TransferCC/getTransferCcTxnById?transferCcTxnId=" + transferCcTxnId);
  }

  uploadFile(payload: FormData) {
    return this.apiservice.uploadFileV2('TransferCC/UploadFile', payload);
  }

  getEnrollUsers(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("TransferCC/GetEnrollUsers", payload);
  }

  changeEnrollmentStatus(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("TransferCC/ChangeEnrollmentStatus", payload);
  }

  updateTransferCcEnroll(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("TransferCC/UpdateTransferCcEnroll", payload);
  }

  getServicesForTransferCc(): Observable<any> {
    return this.apiservice.get("TransferCC/GetServicesForTransferCc");
  }

  getAccountsForAdmin(payload: any): Observable<any> {
    return this.apiservice.get(`TransferCC/GetAccountsForAdmin?userCode=${payload.userCode}&fromDate=${payload.fromDate}&toDate=${payload.toDate}&status=${payload.status}&searchText=${payload.searchText}`);
  }

  changeCardStatus(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("TransferCC/ChangeCardStatus", payload);
  }

  changeAccountStatus(payload: any): Observable<any> {
    return this.apiservice.postWithHeader("TransferCC/ChangeAccountStatus", payload);
  }
}
