import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/core/services/common.service'; 
import printJS from 'print-js';

@Component({
  selector: 'app-ip-aeps-transaction-receipt',
  templateUrl: './ip-aeps-transaction-receipt.component.html',
  styleUrls: ['./ip-aeps-transaction-receipt.component.css']
})
export class IpAepsTransactionReceiptComponent {
 dataList: any;
  TxnDetails: any;
  senderDetail: any;
  totalAmt: number = 0;
  totalFees: number = 0;
  txnMode: any;
  serviceType:any;
  currentUser: any;
  headerText: any;
  bankName:any;
  serviceName:any;
  miniStmtList:any;
  constructor(
    private activeModalNGB: NgbActiveModal,
    private common:CommonService) {
      this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }

  PrintDiv(elementId: any) {
    printJS({ printable: elementId, type: 'html', base64: false, targetStyles: ['*']  });
  }

  aadharFormate(aadhar:any){
    return this.common.aadhaarFormate(aadhar);
  }
}
