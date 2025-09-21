import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class PartnerService {
  currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
  constructor(private apiservice: ApiService) {

  }


  getPartnerDetail(partnerCode: any) {
    const partner = {
      "partnerId": 0,
      "userCode": partnerCode.trim().toUpperCase(),
      "parentId": 0,//this.currentUser.userId,
      "reqType": "D",
      "fromDate":"",
      "toDate":""
    }
    return this.apiservice.postWithHeader('Partner/PartnerDetailList', partner);
  }

  searchPartnerFreezeLimit(payload: any) {
    return this.apiservice.postWithHeader('partner/PartnerFreezeLimitList', payload);
  }

  savePartnerFreezeLimit(payload: any) {
    return this.apiservice.postWithHeader('partner/PartnerFreezeLimitAddModify', payload);
  }

  getUserList(payload: any) {
    return this.apiservice.postWithHeader('users/UserList', payload);
  }

  addPartner(payload: any) {
    return this.apiservice.postWithHeader('partner/PartnerAdd', payload);
  }

  updatePartner(payload: any) {
    return this.apiservice.postWithHeader('partner/PartnerUpdate', payload);
  }

  searchPartnerAccount(payload: any) {
    return this.apiservice.postWithHeader('partner/PartnerAccountList', payload);
  }

  savePartnerAccount(payload: any) {
    return this.apiservice.postWithHeader('partner/PartnerAccountAddModify', payload);
  }

  searchPartnerDetail(payload: any) {
    return this.apiservice.postWithHeader('partner/PartnerDetailList', payload);
  }

  uploadFile(payload: any) {
    return this.apiservice.postWithHeader('Partner/PartnerDocumentAdd', payload);
  }

  getDocFile(payload: any) {
    return this.apiservice.postWithHeader('Partner/PartnerDocumentList', payload);
  }

  changePartnerStatus(payload: any) {
    return this.apiservice.postWithHeader('users/UserChangeStatus', payload);
  }

  changePartnerDocumentStatus(payload: any) {
    return this.apiservice.postWithHeader('Partner/PartnerDocumentChangeStatus', payload);
  }

  userList(userId: any, userCode: any, userType: any, ParentId: any, status: any) {
    const payload = {
      "userId": 0,
      "userCode": userCode.trim().toUpperCase(),
      "userType": userType,
      "parentId": 0,
      "status": status
    }
    return this.apiservice.postWithHeader('Users/UserList', payload);
  }

  userGroupList(userId: any, groupCode?: any) {
    const payload = {
      "userId": userId,
      "groupCode": groupCode
    }
    return this.apiservice.postWithHeader('Users/UserGroupList', payload);
  }

  userAdd(payload: any) {
    return this.apiservice.postWithHeader('Users/UserAdd', payload);
  }

  userModify(payload: any) {
    return this.apiservice.postWithHeader('Users/UserModify', payload);
  }
  
  AddModifyTopupCharge(payload:any){
    return this.apiservice.postWithHeader('PartnerTopup/BankTopupChargeUpdate',payload);
  }

  TopupChargeList(Benebank:any){
    const payload ={
      "beneBankId": Benebank || 0,
      "status": ""
    }
    return this.apiservice.post('PartnerTopup/BankTopupChargeList',payload);
  }

  GenerateOKYCOTP(payload:any){
    return this.apiservice.postWithHeader('Partner/GeneratePartnerOKYCOTP',payload);
  }

  GetEKYCStatus(payload:any){
    return this.apiservice.postWithHeader('Partner/PartnerListEkycDetails',payload);
  }

  SubmitPartnerOKYCOTP(payload:any){
    return this.apiservice.postWithHeader('Partner/SubmitPartnerOKYCOTP',payload);
  }

  verifyPAN(Pan:any,UserCode:any){
    return this.apiservice.get('Partner/AddPANVerification?Pan='+Pan+'&UserCode='+UserCode);
  }

  updatePartnerAgreement(partnerId:any,type:any){
    return this.apiservice.get('Partner/UpdateAgreementDate?PartnerId='+partnerId+'&Type='+type);
  }

  searchPartnerServiceBlock(payload: any) {
    return this.apiservice.postWithHeader('partner/PartnerServiceBlockList', payload);
 }

 changePartnerParent(payload: any) {
  return this.apiservice.postWithHeader('partner/ChangePartnerParent', payload);
}

 addUpdatePartnerServiceBlock(payload: any) {
     return this.apiservice.postWithHeader('partner/PartnerServiceBlockAddUpdate', payload);
  }

  addModifyManagers(payload: any) {
    return this.apiservice.postWithHeader('Users/AddModifyMgrUser', payload);
  }

  listStateMappedToMgr(payload: any) {
    return this.apiservice.postWithHeader('Users/ListStateMappedToMgr', payload);
  }

  changePartnerAccountStatus(payload: any) {
    return this.apiservice.postWithHeader('partner/ChangePartnerAccountStatus', payload);
  }

}