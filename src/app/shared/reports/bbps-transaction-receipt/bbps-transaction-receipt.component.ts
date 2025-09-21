import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import printJS from 'print-js';

@Component({
  selector: 'app-bbps-transaction-receipt',
  templateUrl: './bbps-transaction-receipt.component.html',
  styleUrls: ['./bbps-transaction-receipt.component.css']
})
export class BbpsTransactionReceiptComponent {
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
