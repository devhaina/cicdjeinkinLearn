import { Component } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { WalletService } from 'src/app/core/services/wallet.service';

@Component({
  selector: 'app-topup-withdrawal',
  templateUrl: './topup-withdrawal.component.html',
  styleUrls: ['./topup-withdrawal.component.css']
})
export class TopupWithdrawalComponent {
  amountInWords: any;
  userSearchResult: any;
  partnerCode: any;
  withdrawalAmount = 0;
  Remarks: any = '';
  currentUser: any;
  submitted = false;
  constructor(private commonservice: CommonService,
    private partnerservice: PartnerService,
    private tostr: ToastrService,
    private walletService: WalletService,
    private msg: MessageService) {

  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
  }

  numberToWords(event: any) {
    this.amountInWords = this.commonservice.numberToWords(event);
  }

  getPartnerDetail() {
    if (this.partnerCode) {
      this.partnerservice.getPartnerDetail(this.partnerCode.toUpperCase()).subscribe((result: any) => {
        if (result.length > 0) {
          this.userSearchResult = result[0];
        } else {
          this.tostr.warning('Invalid Partner Code or Not Found.');
        }
      });
    } else {
      this.tostr.warning('Please enter Partner Code.');
    }
  }

  Partnerwithdrawal() {
    this.submitted = true;
    if (this.withdrawalAmount == 0 && this.Remarks == ''){
      return false;
    }
    if (this.withdrawalAmount !== 0 && this.commonservice.numberValueEmptyCheck(this.withdrawalAmount)) {
      const topupDetail = {
        "partnerid": this.userSearchResult.partnerId,
        "parentid": this.currentUser.userType === 0 ? 0 : this.currentUser.userId,
        "topuptype": 'D',
        "amount": this.withdrawalAmount,
        "remarks": this.Remarks,
        "bankname": '',
        "userby": this.currentUser.userCode.toUpperCase()
      }
      this.walletService.partnerTopupWithdrawal(topupDetail).subscribe((result: any) => {
         
        if (result) {
          this.partnerCode = this.userSearchResult.userCode.toUpperCase();
          this.getPartnerDetail();
         // this.msg.showMessage('Success', { body: 'Topup Withdrawal completed Successfully.' });
         this.tostr.success('Topup Withdrawal completed Successfully.');
          this.withdrawalAmount = 0;
          this.amountInWords = '';
          this.Remarks = '';
          this.submitted = false;
        }
      });
    } else {
      this.tostr.warning('Amount is invalid: ' + this.withdrawalAmount);
      return false;
    }
  }

}
