import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import printJS from 'print-js';
import { CommonService } from 'src/app/core/services/common.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-credit-card-receipt',
  templateUrl: './credit-card-receipt.component.html',
  styleUrls: ['./credit-card-receipt.component.css']
})
export class CreditCardReceiptComponent {
  dataList: any;
  beneTxnDetails: any;
  senderDetail: any;
  totalAmt: number = 0;
  totalFees: number = 0;
  txnMode: any;
  currentUser: any;
  headerText: any;
  isCheckStatus: boolean;
  constructor(
    private activeModalNGB: NgbActiveModal,
    private common: CommonService,
    private txnService: TransactionsService) {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }

  PrintDiv(elementId: any) {
    printJS({ printable: elementId, type: 'html', base64: false, targetStyles: ['*'] });
  }
  cardFormate(cardno: any) {
    return this.common.cardFormate(cardno);
  }

  checkStatus() {
    this.txnService.checkBranchXStatusEnquiry(this.dataList?.tranId, environment.ServiceIds.branchxCCServiceId).subscribe((res: any) => {
      if (res.status == 'SUCCESS') {
        this.dataList.statusName = 'Success';
        this.dataList.tranReference = res.opRefId;
        this.dataList.tranDesc = res.message;
        this.isCheckStatus = false;
      } else {
        this.dataList.statusName = res.status;
        this.dataList.tranDesc = res.message;
      }
    })
  }
}
