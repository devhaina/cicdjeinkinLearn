import { Component } from '@angular/core';
import printJS from 'print-js';

@Component({
  selector: 'app-bharat-connect-txn-receipt',
  templateUrl: './bharat-connect-txn-receipt.component.html',
  styleUrls: ['./bharat-connect-txn-receipt.component.css']
})
export class BharatConnectTxnReceiptComponent {
dataList: any;
  consumerNumber: any;
  currentUser: any;
  billFetchDetails:any;
  billerName:any;
  billerId:any;
  billerCategory:any;
  activeModalNGB:any;
  
  constructor() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }

  PrintDiv(elementId: any) {
    printJS({ printable: elementId, type: 'html', base64: false, targetStyles: ['*'] });
  }
}
