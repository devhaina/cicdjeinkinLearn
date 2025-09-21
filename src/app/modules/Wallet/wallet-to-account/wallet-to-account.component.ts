import { Call } from '@angular/compiler';
import { Component, DebugEventListener } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { CommissionSetUpService } from 'src/app/core/services/commission-setup.service';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { WalletService } from 'src/app/core/services/wallet.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { WalletToAccountTransactionReceiptComponent } from 'src/app/shared/reports/wallet-to-account-transaction-receipt/wallet-to-account-transaction-receipt.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-wallet-to-account',
  templateUrl: './wallet-to-account.component.html',
  styleUrls: ['./wallet-to-account.component.css']
})
export class WalletToAccountComponent {
  currentUser: any;
  formGroup!: FormGroup;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  isShow: boolean = true
  accountDetails: any;
  components: any;
  walletBalance: any;
  submitted: boolean;
  transMode: any;
  isDisabled: boolean = false;
  chargeAmt: any = '';
  amountInWords: any = '';
  regexnumber = environment.regex.numberOnly;
  searchText = '';

  constructor(private formBuilder: FormBuilder, private commonService: CommonService,
    private partnerService: PartnerService, private toastr: ToastrService,
    private auth: AuthenticationService,
    private transactionSrvc: TransactionsService,
    public activeModal: NgbModal,
    private commSetup: CommissionSetUpService,
    private msg: MessageService) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      transferMode: ['', [Validators.required]],
      transferAmount: ['', [Validators.required, Validators.pattern(environment.regex.numberOnly)]]
    });

    this.columnDefs = [{
      headerName: "#", field: "userCode", width: 40, cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
        onClick: this.openActionItems.bind(this), label: 'WalletToAccount'
      }
    },
    // { headerName: "Partner Code", field: "userCode" },
    // { headerName: "Partner Name", field: "userName" },
    { headerName: "Verified A/c Name", field: "accountVerifiedName" },
    { headerName: "A/c Number", field: "accountNumber" },
    { headerName: "Bank", field: "bankName" },
    { headerName: "IFSC", field: "ifscCode" },
    { headerName: "A/c Verified", field: "accountVerified" },
    { headerName: "Status", field: "statusName" },
    { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
    { headerName: "Modified Date", field: "LastModifiedOn", valueFormatter: this.commonService.dateFormatter },
    {
      headerName: "Action", field: "userCode", width: 40, cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
        onClick: this.openActionItems.bind(this), label: 'Delete'
      }
    }
    ];

    this.searchPartnerAddAccount();
    this.f['transferMode'].setValue('IMPS');
  }

  get f() {
    return this.formGroup.controls;
  }
  searchPartnerAddAccount() {
    const searchDataJson = {
      "partnerId": this.currentUser.userId,
      "userCode": '',
      "fromDate": '',
      "toDate": '',
      "status": 'A'
    }

    this.partnerService.searchPartnerAccount(searchDataJson).subscribe((result: any) => {
      if (result) {
        this.rowData = result.filter((x: any) => x.accountVerified == 'YES');
      }
    })
  }

  back() {
    this.isShow = !this.isShow;
    this.submitted = false;
    this.formGroup.reset();
    this.f['transferMode'].setValue('IMPS');
    this.chargeAmt = '';
    this.amountInWords = '';
  }

  openActionItems(data: any, action?: any) {
    //this.back();
     this.accountDetails = data.rowData;
    if (action == 'Transfer') {
      this.isShow = !this.isShow;
      this.getWalletBalance();
    } else if (action == 'Delete') {
      this.msg.showMessage('Warning', {
        body: 'Are you sure, do you want to delete this account?',
        callback: this.deleteAccount,
        caller: this,
        isConfirmation: true,
        btnText: 'Yes',
        cancelBtnText: 'No',
        IsCancel: false
      })
    }
  }

  deleteAccount(modelRef: NgbModalRef, Caller: WalletToAccountComponent) {
    const searchDataJson = {
      "accountId": Caller.accountDetails.accountId,
      "status": 'X'
    }

    Caller.partnerService.changePartnerAccountStatus(searchDataJson).subscribe((result: any) => {
      if (result) {
        Caller.searchPartnerAddAccount();
      } else {
        Caller.toastr.warning('Something went wrong, try again later');
      }
    })
  }



  getWalletBalance() {
    const data = {
      'partnerId': this.currentUser.userId
    }
    this.auth.getWalletBalance(data).subscribe((result: any) => {

      if (result) {
        this.walletBalance = result.availBal;
      }
    })
  }

  confirmSubmit() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }
    var pattern = new RegExp(this.regexnumber);
    if (!pattern.test(this.f['transferAmount'].value)) {
      this.toastr.warning("Invalid Amount");
      return false;
    }
    // if (this.f['transferAmount'].value < 100 || this.f['transferAmount'].value > 200000) {
    //   this.toastr.warning('Transaction amount should be Rs. 100 to 2,00,000');
    //   return false;
    // }
    if (this.f['transferAmount'].value > this.walletBalance) {
      this.toastr.warning('Amount cannot be greater than wallet Amount.');
      return false;
    }
    if (this.chargeAmt == '') {
      this.toastr.warning('Charge is not configured for credit card, please contact with support team.');
      return false;
    }
    if (this.f['transferAmount'].value !== 0 && this.commonService.numberValueEmptyCheck(this.f['transferAmount'].value)) {
      this.msg.showMessage('Warning', {
        body: 'are you sure to want to wallet to a/c?',
        callback: this.walletToAccount,
        caller: this,
        isConfirmation: true,
        btnText: 'Yes',
        cancelBtnText: 'No',
        IsCancel: false
      });
    } else {
      this.toastr.warning('Amount is invalid: ' + this.f['transferAmount'].value);
    }
  }

  walletToAccount(modelRef: NgbModalRef, Caller: WalletToAccountComponent) {
    Caller.isDisabled = true;
    const payload = {
      "partnerId": Caller.currentUser.userId,
      "serviceId": environment.ServiceIds.wallettoacServiceId,
      "tranReference": "",
      "tranReference1": "",
      "tranType": "D",
      "tranDesc": "wallet to account",
      "tranAmount": Caller.f['transferAmount'].value,
      "tranFee": Caller.chargeAmt,
      "status": "P",
      "udf1": Caller.currentUser.mobile,
      "udf2": Caller.accountDetails.accountNumber,
      "udf3": Caller.f['transferMode'].value + '/' + Caller.accountDetails.bankName + '/' + Caller.accountDetails.ifscCode,
      "udf4": "",
      "udf5": Caller.accountDetails.accountVerifiedName,
      "udf6": Caller.currentUser.email,
      "udf7": "",
      "udf8": Caller.accountDetails.accountId,
      "userBy": Caller.currentUser.userCode,
      "tranVia": "W"
    }
    Caller.transactionSrvc.newTransaction(payload).subscribe({
      next: response => {
        Caller.transMode = Caller.f['transferMode'].value;
        Caller.openReceipt(response);
        Caller.searchPartnerAddAccount();
        Caller.back();
        setTimeout(() => {
          Caller.isDisabled = false;
        }, 5000);
      }, error: error => {
        Caller.isDisabled = false
      }
    })
  }

  openReceipt(data: any) {
    const modalRef = this.activeModal.open(WalletToAccountTransactionReceiptComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    const modalInstance: WalletToAccountTransactionReceiptComponent = modalRef.componentInstance;
    modalInstance.response = data[0];
    modalInstance.accountDetails = this.accountDetails;
    modalInstance.transMode = this.transMode;
    modalInstance.serviceId = environment.ServiceIds.wallettoacServiceId;
  }

  getServiceSetupChargeComm() {
    if (this.f['transferAmount'].errors) {
      return false;
    }
    this.chargeAmt = this.f['transferAmount'].value == '' ? '' : this.chargeAmt;
    if (this.f['transferMode'].value == '' || this.f['transferAmount'].value == '') {
      return false;
    }
    if (this.f['transferAmount'].value < 100) {
      this.chargeAmt = '';
      this.toastr.warning('Minimum amount should be Rs. 100');
      return false;
    }
    this.submitted = true;
    const payload = {
      "partnerId": this.accountDetails.partnerId,
      "serviceId": environment.ServiceIds.wallettoacServiceId,
      "serviceGroup": 'WALLETTOAC',
      "txnAmount": this.f['transferAmount'].value
    }
    return this.commSetup.getDMTPayoutServiceSetupChargeComm(payload).subscribe((res: any) => {
      this.submitted = false;
      if (res && res.length > 0) {
        var charge = this.f['transferMode'].value == 'IMPS' ? res[0].charge1 : res[0].charge2;
        this.chargeAmt = res[0].chargeType == 'P' ? charge * this.f['transferAmount'].value : charge;
      } else {
        this.chargeAmt = '';
        this.toastr.warning('Charge is not configured for wallet to a/c, please contact with admin support.');
      }
    })
  }

  numberToWords(event: any) {
    this.amountInWords = this.commonService.numberToWords(event);
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

}