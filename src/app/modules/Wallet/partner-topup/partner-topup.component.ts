import { Component } from '@angular/core';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { WalletService } from 'src/app/core/services/wallet.service';
import { environment } from 'src/environments/environment';
import { AgencyListService } from 'src/app/core/services/agencylist.service';

export interface Agency {
  id: number;
  name: string;
}

@Component({
  selector: 'app-partner-topup',
  templateUrl: './partner-topup.component.html',
  styleUrls: ['./partner-topup.component.css']
})
export class PartnerTopupComponent {
  amountInWords: any;
  userSearchResult: any = [];
  partnerCode: any;
  userType:any = 3;
  topupAmount:any;
  topupRemarks: any;
  topupCharge: any;
  topupMode: any;
  agencyId: any;
  currentUser: any;
  isShow: boolean;
  regexnumber = environment.regex.numberOnly;
  agencies: Agency[] = [];
  selectedAgencyId!: number;
  constructor(private commonservice: CommonService,
    private partnerservice: PartnerService,
    private tostr: ToastrService,
    private walletService: WalletService,
    private msg: MessageService,
    private agencyListService: AgencyListService) {
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.agencyListService.getAgencyLists().subscribe({
      next: (data: any) => {
        const filterData = data.filter((item: { name: string }) => item.name.includes('PG'));
        this.agencies = [
            { id: -1, name: 'Others' }, ...filterData
        ];
      },
      error: (err) => {
        console.error('Error loading agencies', err);
      }
    });
  }

  numberToWords(event: any) {
    this.amountInWords = this.commonservice.numberToWords(event);
  }

  getPartnerDetail() {
    this.userSearchResult = [];
    if (this.partnerCode && this.userType) {
      const payload = {
        "partnerId": 0,
        "userCode": this.partnerCode.toUpperCase() || this.userSearchResult.userCode.toUpperCase(),
        "parentId": 0,
        "fromDate": '',
        "toDate": '',
        "status": 'A',
        "autoId": 0,
        "mdParentId":0,
        "userType": this.userType,
        "reqType": "D"
      }
      this.partnerservice.searchPartnerDetail(payload).subscribe((result: any) => {
        if (result.length > 0) {
          this.isShow = true;
          this.userSearchResult = result;
        } else {
          this.tostr.warning('Invalid Partner Code or Not Found.');
        }
      });
    } else {
      this.tostr.warning('Please enter Partner Code.');
    }
  }

  PartnerTopup(modelRef: NgbModalRef, Caller: PartnerTopupComponent) {
      const topupDetail = {
        "partnerid": Caller.userSearchResult[0].partnerId,
        "parentid": Caller.currentUser.userType === 0 ? 0 : Caller.currentUser.userId,
        "topuptype": 'C',
        "amount": Caller.topupAmount,
        "remarks": Caller.topupRemarks,
        "charge": Caller.topupCharge,
        "topupMode": Caller.selectedAgencyId === -1 ? -1 : 5,
        "agencyId": Caller.selectedAgencyId === -1 ? -1 : Caller.selectedAgencyId,
        "bankname": '',
        "userby": Caller.currentUser.userCode.toUpperCase(),
      }
      console.log(topupDetail);
      Caller.walletService.partnerTopupWithdrawal(topupDetail).subscribe((result: any) => {
        if (result) {
          Caller.partnerCode = Caller.userSearchResult[0].userCode.toUpperCase();
          Caller.getPartnerDetail();
          Caller.tostr.success('Topup completed Successfully.');
          Caller.topupAmount = 0;
          Caller.topupCharge = 0;
          Caller.amountInWords = '';
          Caller.topupRemarks = '';
        }
      });

  }

  confirmSubmit() {
    var pattern = new RegExp(this.regexnumber);
    if(!pattern.test(this.topupAmount)){
      this.tostr.warning("Invalid Amount");
      return false;
    }
    if (this.topupAmount !== 0 && this.commonservice.numberValueEmptyCheck(this.topupAmount)) {
      this.msg.showMessage('Warning', {
        body: 'are you sure to want to top up?',
        callback: this.PartnerTopup,
        caller: this,
        isConfirmation: true,
        btnText: 'Yes',
        cancelBtnText: 'No',
        IsCancel: false
      });
    } else {
      this.tostr.warning('Amount is invalid: ' + this.topupAmount);
    }
  }

  showDetailsForm() {
    this.isShow = !this.isShow;
    this.userSearchResult = [];
    this.partnerCode = '';
    this.topupAmount = 0;
    this.topupRemarks = '';
    this.amountInWords = '';
  }
}
