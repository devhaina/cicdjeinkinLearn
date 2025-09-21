import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import printJS from 'print-js';

@Component({
  selector: 'app-dmt-transaction-receipt',
  templateUrl: './dmt-transaction-receipt.component.html',
  styleUrls: ['./dmt-transaction-receipt.component.css']
})
export class DmtTransactionReceiptComponent {
  dataList: any;
  beneTxnDetails: any;
  senderDetail: any;
  totalAmt: number = 0;
  totalFees: number = 0;
  txnMode: any;
  currentUser: any;
  headerText : any;
  constructor(
    private activeModalNGB: NgbActiveModal) {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    console.log(this.dataList)
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }

  PrintDiv(elementId: any) {
    printJS({ printable: elementId, type: 'html', base64: false, targetStyles: ['*'] });
  }
}
