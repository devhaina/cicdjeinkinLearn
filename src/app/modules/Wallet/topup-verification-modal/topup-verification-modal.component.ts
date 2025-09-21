import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { WalletService } from 'src/app/core/services/wallet.service';

@Component({
  selector: 'app-topup-verification-modal',
  templateUrl: './topup-verification-modal.component.html',
  styleUrls: ['./topup-verification-modal.component.css']
})
export class TopupVerificationModalComponent {
  action: any;
  title: any;
  rowData: any;
  reason: any;
  currentUser: any;
  caller: any;
  callBackMethodName: any;
  constructor(
    private activeModalNGB: NgbActiveModal,
    private wallatSrvc: WalletService,
    private toastr: ToastrService,
    private commonService: CommonService) {

  }
  ngOnInit() {
    this.title = this.action == 'A' ? 'Approve' : 'Reject';
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }

  topupVerification() {
    const payload = {
      "topupId": this.rowData.topupId,
      "action": this.action,
      "reason": this.reason,
      "userBy": this.currentUser.userCode.toUpperCase()
    }
    this.wallatSrvc.partnerTopupVerification(payload).subscribe((response: any) => {
      if (response) {
        this.toastr.success(this.title + ' Successfully');
        this.close(false);
        this.caller.search();
      }
    })
  }

  numberToWords(amount: any) {
    return this.commonService.numberToWords(amount, true);
  }

  downloadFile() {
    var FileSaver = require('file-saver');
    var fileName = this.rowData.filePath.split('//')[3];
    this.commonService.downloadFile(this.rowData.filePath).subscribe(response => {
      if(response.status == 404){
        this.toastr.warning(response.title);
        return false;
      }
      FileSaver.saveAs(response, fileName);
    })
  }

}
