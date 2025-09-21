import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class ReportsService {

  constructor(private api: ApiService) { }

  searchLedgerReport(ledgerData: any) {
    return this.api.postWithHeader('Report/LedgerReport', ledgerData);
  }
  searchTransactionSlipPrint(tranPrintReport: any) {
    return this.api.postWithHeader('Report/TransactionPrintSlipsReport', tranPrintReport);
  }

  searchManualRefundLog(manualRefundLog: any) {
    return this.api.postWithHeader('Report/ManualRefundLogReports', manualRefundLog);
  }

  searchPartnerCommission(partnerCommission: any) {
    return this.api.postWithHeader('Report/PartnerCommReports', partnerCommission);
  }

  pgWiseMDPCommission(partnerCommission: any) {
    return this.api.postWithHeader('Report/PGCommissionReport', partnerCommission);
  }

  CardChargeCommission(partnerCommission: any) {
    return this.api.postWithHeader('Report/CardChangeReport', partnerCommission);
  }

  CommissionSummaryReport(partnerCommission: any) {
    return this.api.postWithHeader('Report/CommissionSummaryReport', partnerCommission);
  }
  searchPartnerCommissionDetails(partnerCommission: any) {
    return this.api.postWithHeader('Report/PartnerCommDetails', partnerCommission);
  }
  searchDistributorTransactionSummary(list: any) {
    return this.api.postWithHeader('Report/GetDistributorTransactionSummary', list);
  }

  searchTransferReport(list: any) {
    return this.api.postWithHeader('Report/TransferReport', list);
  }

  searchTopUpReport(list: any) {
    return this.api.postWithHeader('Report/PartnerTopupTransferReport', list);
  }
  
 searchPartnerTransactionReport(list: any) {
    return this.api.postWithHeader('Report/PartnerTransactionReport', list);
  }

  searchTransactionReport(list: any) {
    return this.api.postWithHeader('Report/TransactionReport', list);
  }

  printTransactionReport(payload: any) {
    return this.api.postWithHeader('Report/TransactionPrintSlipsReport', payload);
  }

  searchPartnerSummaryReport(list:any){
    return this.api.postWithHeader('Partner/PartnerSummaryList', list);
  }

  searchMDistributorDetail(list:any){
    return this.api.postWithHeader('Report/MDistributorDetailReport', list);
  }

  searchSDistributorSummary(list:any){
    return this.api.postWithHeader('Report/SDistributorSummaryReport', list);
  }

  searchSDistributorDetail(list:any){
    return this.api.postWithHeader('Report/SDistributorDetailReport', list);
  }

  searchRetailerSummary(list:any){
    return this.api.postWithHeader('Report/RetailerSummaryReport', list);
  }

  searchRetailerDetail(list:any){
    return this.api.postWithHeader('Report/RetailerDetailReport', list);
  }

  searchVendorWiseTxnReport(payload: any) {
    return this.api.get('Report/VendorWiseTxnReport?FromDate='+payload.fromDate+'&ToDate='+payload.toDate);
  }

  searchPartnerEODBalReport(payload: any) {
    return this.api.postWithHeader('Report/PartnerEODBalReports', payload);
  }

  searchTranSummaryReport(list: any) {
    return this.api.postWithHeader('Report/TranSummaryReport', list);
  }

  searchPartnerReport(list:any){
    return this.api.postWithHeader('Report/PartnerReport', list);
  }

  searchRefundLogReport(payload: any) {
    return this.api.postWithHeader('Report/RefundLogReports', payload);
  }

  digiSevaPgReport(payload: any) {
    return this.api.postWithHeader('Report/DigiSevaPgReport', payload);
  }

}
