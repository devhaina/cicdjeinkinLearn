import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import printJS from 'print-js';
import { RazorpayGatewayService } from 'src/app/core/services/razorpay-gateway/razorpay-gateway.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-transaction-receipt',
  templateUrl: './wallet-to-account-transaction-receipt.component.html',
  styleUrls: ['./wallet-to-account-transaction-receipt.component.css']
})
export class WalletToAccountTransactionReceiptComponent {
  response: any;
  accountDetails: any;
  transMode: any;
  currentUser: any;
  isCheckStatus: boolean = false;
  serviceId: number;

  constructor(
    private activeModalNGB: NgbActiveModal, private txnService: TransactionsService,
  private razorpayGatewayService:RazorpayGatewayService) {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
  }

  ngOnInit() {
    this.isCheckStatus = (this.response?.statusName.toUpperCase() == 'PENDING' && this.transMode.toUpperCase() == 'IMPS') ? true : false;
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }

  PrintDiv(elementId: any) {
    printJS({ printable: elementId, type: 'html', base64: false, targetStyles: ['*'] });
  }

  checkStatus() {
    if (this.serviceId === environment.ServiceIds.rpwallettoacServiceId) {
      this.razorpayGatewayService.updatePayoutStatus(this.response?.tranId).subscribe((res: any) => {
        if (res.status == 'S') {
          this.response.statusName = 'Success';
          // this.response.tranReference = res.opRefId;
           this.response.tranDesc = res.tranDesc;
          this.isCheckStatus = false;
        }else if (res.status == 'F') {
          this.response.statusName = 'Failed';
          // this.response.tranReference = res.opRefId;
           this.response.reason = res.tranDesc;
          this.isCheckStatus = false;
        }
      })
    } else {
      this.txnService.checkBranchXStatusEnquiry(this.response?.tranId, environment.ServiceIds.wallettoacServiceId).subscribe((res: any) => {
        if (res.status == 'SUCCESS') {
          this.response.statusName = 'Success';
          this.response.tranReference = res.opRefId;
          this.response.tranDesc = res.message;
          this.isCheckStatus = false;
        }
      })
    }

  }
}
