import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ServiceModel, serviceProp } from 'src/app/core/models/servicemodel';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { CommissionSetUpService } from 'src/app/core/services/commission-setup.service';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { WalletToAccountTransactionReceiptComponent } from 'src/app/shared/reports/wallet-to-account-transaction-receipt/wallet-to-account-transaction-receipt.component';
import { environment } from 'src/environments/environment';
import { AddAccountComponent } from '../../channels/add-account/add-account.component';
import { DmtPayoutService } from 'src/app/core/services/dmt-payout/dmt-payout.service';

@Component({
  selector: 'app-dmt-wallet-to-account',
  templateUrl: './dmt-wallet-to-account.component.html',
  styleUrls: ['./dmt-wallet-to-account.component.css'],
})
export class DmtWalletToAccountComponent {
  currentUser: any;
  formGroup!: FormGroup;
  formGroupSave!: FormGroup;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  isShow: boolean = true;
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
  isAccountAddFormVisible: boolean = false;
  partnerCode: any = '';
  isPartnerSearch: boolean = false;
  submittedsave: any;
  isSubmitFreeze: boolean = false;
  file: File;
  fileName: any;
  imageBase64: any;
  isEdit: boolean = false;
  accountId: any;
  docPath: any = '';
  partnerAccDetail: any;
  @ViewChild('template') modalContent: TemplateRef<any>;
  @ViewChild('valOTP') valOTP: TemplateRef<any>;
  masterData = { id: 0, status: 'A', listfor: 0 };
  bankList: any;
  isShowList: boolean = true;
  valOTPForm: FormGroup;
  paymentMethodService = 0;
  data: any;
  txnResponse: any;
  constructor(
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private partnerService: PartnerService,
    private toastr: ToastrService,
    private auth: AuthenticationService,
    private transactionSrvc: TransactionsService,
    public activeModal: NgbModal,
    private commSetup: CommissionSetUpService,
    private msg: MessageService,
    private transactionsService: TransactionsService,
    private modal: NgbModal,
    private dmtPayoutService: DmtPayoutService
  ) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent,
    };
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.getMasterBank();
    this.isAccountAddFormVisible = true;
    this.isShow = true;
    this.formGroup = this.formBuilder.group({
      transferMode: ['', [Validators.required]],
      transferAmount: [
        '',
        [Validators.required, Validators.pattern(environment.regex.numberOnly)],
      ],
    });

    this.columnDefs = [
      {
        headerName: '#',
        field: 'userCode',
        width: 40,
        cellRenderer: 'actionItemsAgGrid',
        cellRendererParams: {
          onClick: this.openActionItems.bind(this),
          label: 'WalletToAccount',
        },
      },
      { headerName: 'Partner Code', field: 'userCode' },
      // { headerName: "Partner Name", field: "userName" },
      // { headerName: 'Verified A/c Name', field: 'accountVerifiedName' },
      { headerName: 'A/c Name', field: 'accountName' },

      { headerName: 'A/c Number', field: 'accountNumber' },
      { headerName: 'Bank', field: 'bankName' },
      { headerName: 'IFSC', field: 'ifscCode' },
      // { headerName: 'A/c Verified', field: 'accountVerified' },
      {
        headerName: 'A/c Verify',
        field: 'accountVerified',
        cellRenderer: 'actionItemsAgGrid',
        cellRendererParams: {
          onClick: this.openActionItems.bind(this),
          label: 'PartnerAccVerify',
        },
      },
      { headerName: 'A/c Verified Name', field: 'accountVerifiedName' },
      { headerName: 'Status', field: 'statusName' },
      {
        headerName: 'Created Date',
        field: 'createdOn',
        valueFormatter: this.commonService.dateFormatter,
      },
      // {
      //   headerName: 'Modified Date',
      //   field: 'LastModifiedOn',
      //   valueFormatter: this.commonService.dateFormatter,
      // },

      {
        headerName: 'Action',
        field: 'userCode',
        width: 40,
        cellRenderer: 'actionItemsAgGrid',
        cellRendererParams: {
          onClick: this.openActionItems.bind(this),
          label: 'Delete',
        },
      },
    ];

    this.searchPartnerAddAccount();
    this.getDMTPeyoutPaymentMethod();
    this.f['transferMode'].setValue('IMPS');
    this.formGroupSave = this.formBuilder.group({
      accountName: ['', [Validators.required]],
      accountNumber: [
        '',
        [
          Validators.required,
          Validators.pattern(environment.regex.accountNumber),
        ],
      ],
      ifscCode: [
        '',
        [
          Validators.required,
          Validators.pattern(environment.regex.ifsc),
          Validators.maxLength(11),
        ],
      ],
      bankId: ['', [Validators.required]],
      mobileNumber: ['', [Validators.required]],
      receipt: [''],
      remarks: [''],
      reason: [''],
      status: [''],
    });
    this.valOTPForm = this.formBuilder.group({
      otp: ['', [Validators.required, Validators.maxLength(6)]],
    });

    this.fs['bankId'].setValue('');
    this.fs['bankId'].updateValueAndValidity();
    this.fs['status'].setValue('A');
    this.fs['status'].updateValueAndValidity();
    
    this.fs['mobileNumber'].setValue('');
    if (this.currentUser.userType != 0) {
      this.fs['reason'].disable();
      this.fs['status'].disable();
      // this.f['userCode'].setValue(this.currentUser.userCode);
      // this.f['userCode'].disable();
      this.fs['receipt'].addValidators(Validators.required);
    }
  }

  get fs() {
    return this.formGroupSave.controls;
  }
  get f() {
    return this.formGroup.controls;
  }
  get fso() {
    return this.valOTPForm.controls;
  }
  searchPartnerAddAccount() {
    const searchDataJson = {
      partnerId: this.currentUser.userId,
      userCode: this.currentUser.userCode,
      fromDate: '',
      toDate: '',
      status: '',
    };

    this.partnerService
      .searchPartnerAccount(searchDataJson)
      .subscribe((result: any) => {
        if (result) {
          this.rowData = result.filter((x: any) => x.status !== 'X');
          // this.rowData = result;
        }
      });
  }

  back() {
    this.isShow = !this.isShow;
    this.isShowList = !this.isShowList;
    this.submitted = false;
    this.formGroup.reset();
    this.f['transferMode'].setValue('IMPS');
    this.chargeAmt = '';
    this.amountInWords = '';
  }

  openActionItems(data: any, action?: any) {
    //this.back();
    this.partnerAccDetail = data.rowData;
    this.docPath = data.rowData.attachDoc;
    this.fs['receipt'].removeValidators(Validators.required);
    this.accountDetails = data.rowData;
    if (action == 'Transfer') {
      this.isShow = !this.isShow;
      this.isShowList = !this.isShowList;
      this.getWalletBalance();
    } else if (action == 'Delete') {
      this.msg.showMessage('Warning', {
        body: 'Are you sure, do you want to delete this account?',
        callback: this.deleteAccount,
        caller: this,
        isConfirmation: true,
        btnText: 'Yes',
        cancelBtnText: 'No',
        IsCancel: false,
      });
    } else if (action == 'Verify A/c') {
      this.msg.showMessage('Warning', {
        body: 'To verify your a/c you will get charge of 4 rupees, are you sure to want to continue?',
        callback: this.CallBackMethod,
        caller: this,
        isConfirmation: true,
        btnText: 'Yes',
        cancelBtnText: 'No',
        IsCancel: false,
      });
    }
  }

  getDMTPeyoutPaymentMethod() {
    this.dmtPayoutService
      .getDmtPayoutPaymentMethod({ serviceType: 'DMTPAYOUTWTA' })
      .subscribe({
        next: (result: any) => {
          if (result && result.length > 0) {
            this.paymentMethodService = result[0]?.serviceId;
          } else {
            this.paymentMethodService = 0; // fallback if no data
          }
        },
        error: (error: any) => {
          console.error('Error fetching DMT Payout Payment Method:', error);
          this.paymentMethodService = 0;
        },
      });
  }

  deleteAccount(modelRef: NgbModalRef, Caller: DmtWalletToAccountComponent) {
    const searchDataJson = {
      accountId: Caller.accountDetails.accountId,
      status: 'X',
    };

    Caller.partnerService
      .changePartnerAccountStatus(searchDataJson)
      .subscribe((result: any) => {
        if (result) {
          Caller.searchPartnerAddAccount();
        } else {
          Caller.toastr.warning('Something went wrong, try again later');
        }
      });
  }

  getWalletBalance() {
    const data = {
      partnerId: this.currentUser.userId,
    };
    this.auth.getWalletBalance(data).subscribe((result: any) => {
      if (result) {
        this.walletBalance = result.availBal;
      }
    });
  }

  confirmSubmit() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }
    this.getDMTPeyoutPaymentMethod();
    var pattern = new RegExp(this.regexnumber);
    if (!pattern.test(this.f['transferAmount'].value)) {
      this.toastr.warning('Invalid Amount');
      return false;
    }
    if (
      this.f['transferAmount'].value < 100 ||
      this.f['transferAmount'].value > 50000
    ) {
      this.toastr.warning('Transaction amount should be Rs. 100 to 50,000');
      return false;
    }
    if (this.f['transferAmount'].value > this.walletBalance) {
      this.toastr.warning('Amount cannot be greater than wallet Amount.');
      return false;
    }
    if (this.chargeAmt == '') {
      this.toastr.warning(
        'Charge is not configured for credit card, please contact with support team.'
      );
      return false;
    }
    if (this.paymentMethodService == 0) {
      this.toastr.warning(
        'Payment method is not configured for wallet to a/c, please contact with admin support.'
      );
      return false;
    }
    if (
      this.f['transferAmount'].value !== 0 &&
      this.commonService.numberValueEmptyCheck(this.f['transferAmount'].value)
    ) {
      this.msg.showMessage('Warning', {
        body: 'are you sure to want to wallet to a/c?',
        callback: this.walletToAccount,
        caller: this,
        isConfirmation: true,
        btnText: 'Yes',
        cancelBtnText: 'No',
        IsCancel: false,
      });
    } else {
      this.toastr.warning(
        'Amount is invalid: ' + this.f['transferAmount'].value
      );
    }
  }

  walletToAccount(modelRef: NgbModalRef, Caller: DmtWalletToAccountComponent) {
    Caller.isDisabled = true;
    const payload = {
      partnerId: Caller.currentUser.userId,
      serviceId: Caller.paymentMethodService,
      tranReference: '',
      tranReference1: '',
      tranType: 'D',
      tranDesc: 'wallet to account',
      tranAmount: Caller.f['transferAmount'].value,
      tranFee: Caller.chargeAmt,
      status: 'P',
      udf1: Caller.currentUser.mobile,
      udf2: Caller.accountDetails.accountNumber,
      udf3:
        Caller.f['transferMode'].value +
        '/' +
        Caller.accountDetails.bankName +
        '/' +
        Caller.accountDetails.ifscCode,
      udf4: '',
      udf5: Caller.accountDetails.accountName,
      udf6: Caller.currentUser.email,
      udf7: '',
      udf8: Caller.accountDetails.accountId,
      userBy: Caller.currentUser.userCode,
      tranVia: 'W',
    };
    Caller.transactionSrvc.newTransaction(payload).subscribe({
      next: (response: any) => {
        Caller.transMode = Caller.f['transferMode'].value;
        Caller.openReceipt(response);
        Caller.searchPartnerAddAccount();
        Caller.back();
        setTimeout(() => {
          Caller.isDisabled = false;
        }, 5000);
      },
      error: (error: any) => {
        Caller.isDisabled = false;
      },
    });
  }

  openReceipt(data: any) {
    const modalRef = this.activeModal.open(
      WalletToAccountTransactionReceiptComponent,
      { backdrop: 'static', size: 'lg', keyboard: false, centered: true }
    );
    const modalInstance: WalletToAccountTransactionReceiptComponent =
      modalRef.componentInstance;
    modalInstance.response = data[0];
    modalInstance.accountDetails = this.accountDetails;
    modalInstance.transMode = this.transMode;
    modalInstance.serviceId = environment.ServiceIds.rpwallettoacServiceId;
  }

  getServiceSetupChargeComm() {
    if (this.f['transferAmount'].errors) {
      return false;
    }
    this.chargeAmt = this.f['transferAmount'].value == '' ? '' : this.chargeAmt;
    if (
      this.f['transferMode'].value == '' ||
      this.f['transferAmount'].value == ''
    ) {
      return false;
    }
    if (this.f['transferAmount'].value < 100) {
      this.chargeAmt = '';
      this.toastr.warning('Minimum amount should be Rs. 100');
      return false;
    }
    this.submitted = true;
    const payload = {
      partnerId: this.accountDetails.partnerId,
      serviceId: this.paymentMethodService, // environment.ServiceIds.wallettoacServiceId,
      serviceGroup: 'WALLETTOAC',
      txnAmount: this.f['transferAmount'].value,
    };
    return this.commSetup
      .getDMTPayoutServiceSetupChargeComm(payload)
      .subscribe((res: any) => {
        this.submitted = false; 
        if (res && res.length > 0) {
          var charge =
            this.f['transferMode'].value == 'IMPS'
              ? res[0].impsCharge
              : res[0].neftCharge;
          this.chargeAmt =
            res[0].chargeType == 'P'
              ? charge * this.f['transferAmount'].value
              : charge;
        } else {
          this.chargeAmt = '';
          this.toastr.warning(
            'Charge is not configured for wallet to a/c, please contact with admin support.'
          );
        }
      });
  }

  numberToWords(event: any) {
    this.amountInWords = this.commonService.numberToWords(event);
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }
  handleFileInput(files: any) {
    this.file = files.target.files[0];
    if (this.file && this.commonService.isValidFile(this.file.name)) {
      this.fileName = this.file.name;
      var myReader: FileReader = new FileReader();
      myReader.onloadend = (e) => {
        this.imageBase64 = myReader.result?.toString().split(',')[1];
        this.fs['receipt'].setValue(this.imageBase64);
      };
      myReader.readAsDataURL(this.file);
    } else {
      this.toastr.warning('Please upload valid file.');
    }
  }

  getMasterBank() {
    this.masterData.listfor = 9;
    this.commonService
      .getMasterData(this.masterData)
      .subscribe((result: any) => {
        if (result) {
          this.bankList = result;
        }
      });
  }

  downloadFile() {
    var FileSaver = require('file-saver');
    var fileName = this.docPath.split('//')[3];
    this.commonService.downloadFile(this.docPath).subscribe((response) => {
      if (response.status == 404) {
        this.toastr.warning(response.title);
        return false;
      }
      FileSaver.saveAs(response, fileName);
    });
  }

  CallBackMethod(modelRef: NgbModalRef, Caller: DmtWalletToAccountComponent) {   
    Caller.submit(Caller);
  }

  submit(Caller: DmtWalletToAccountComponent) { 
    var ServiceProp = new serviceProp();
    var model = new ServiceModel();
    ServiceProp.partnerId =   this.currentUser.userId;
    ServiceProp.serviceId = Caller.paymentMethodService; // environment.ServiceIds.intsantPayWTCServiceId;
    ServiceProp.agencyId = 0;
    ServiceProp.transType = 'D';
    ServiceProp.transDesc = '';
    ServiceProp.transAmt = 4;
    ServiceProp.transfees = 0;
    ServiceProp.status = 'P';
    ServiceProp.udf1 = this.partnerAccDetail.mobile;
    ServiceProp.udf2 = this.partnerAccDetail.accountNumber;
    ServiceProp.udf3 =
      'IMPS' +
      '/' +
      this.partnerAccDetail?.bankName +
      '/' +
      this.partnerAccDetail?.ifscCode;
    ServiceProp.udf4 = '';
    ServiceProp.udf5 = this.partnerAccDetail?.accountName;
    ServiceProp.udf6 = this.partnerAccDetail?.accountId;
    ServiceProp.udf7 = this.partnerAccDetail?.bankId;
    ServiceProp.udf8 = this.currentUser.userCode.toUpperCase();
    ServiceProp.transVia = 'W';
    const payload = model.getTransactionpayload(ServiceProp);
    this.transactionsService.newTransaction(payload).subscribe({
      next: (response: any) => {
        if (response && response[0].statusName == 'Failed') {
          this.txnResponse = response[0];
          this.modal.open(this.modalContent, {
            backdrop: 'static',
            size: 'md',
            keyboard: false,
            centered: true,
          });
        } else {
          this.txnResponse = response[0];
          this.modal.open(this.modalContent, {
            backdrop: 'static',
            size: 'md',
            keyboard: false,
            centered: true,
          });
          this.searchPartnerAddAccount();
        }
      },
    });
  }
  close() {
    this.modal.dismissAll();
  }

  isFormVisible() {
    // this.isShow = !this.isShow;
  }

  partnerAccountMobileVerify() {
    this.submittedsave = true;
    if (this.formGroupSave.invalid) {
      return false;
    }
    const data = {
      logId: 0,
      userId: this.currentUser.userId,
      agencyId: 0,
      mobile: this.fs['mobileNumber'].value,
      otp: '',
      srcType: '2FA',
      reqType: 'A',
    };
    this.auth.sendOTPCode(data).subscribe((res) => {
      if (res) {
        console.log(res);
        this.data = res;
        const modalRef = this.activeModal.open(this.valOTP, {
          backdrop: 'static',
          size: 'md',
          keyboard: false,
          centered: true,
        });
        const modalInstance = modalRef.componentInstance;
        modalInstance.data = res;
      }
    });
  }

  OpenModel() {
    const data = {
      logId: 0,
      userId: this.currentUser.userId,
      agencyId: 0,
      mobile: this.fs['mobileNumber'].value,
      otp: '',
      srcType: '2FA',
      reqType: 'A',
    };
    this.auth.sendOTPCode(data).subscribe({
      next: (result: any) => {
        if (result) {
          console.log(result);
          this.data = result;
        }
      },
    });
    this.modal.open(this.valOTP, {
      backdrop: 'static',
      size: 'md',
      keyboard: false,
      centered: true,
    });
  }

  validateOTP() {
    this.submitted = true;
    if (this.valOTPForm.invalid) {
      return false;
    }
    console.log(this.data);
    const dataValue = {
      logId: this.data.logId,
      userId: this.currentUser.userId,
      agencyId: 0,
      mobile: this.fs['mobileNumber'].value,
      otp: this.fso['otp'].value,
      srcType: '2FA',
      reqType: 'V',
    };
    this.auth.sendOTPCode(dataValue).subscribe((res) => {
      if (res) {
        console.log(res);
        this.toastr.success('Mobile number verified successfully.');
        this.savePartnerAccount();
      }
      this.close();
    });
  }

  savePartnerAccount() {
    this.submittedsave = true;
    if (this.formGroupSave.invalid) {
      return false;
    }
    if (this.fs['bankId'].value == '') {
      return false;
    }
    const payload = {
      accountId: this.isEdit == true ? this.accountId : 0,
      partnerId: this.currentUser.userType == 0 ? 0 : this.currentUser.userId,
      accountName: this.fs['accountName'].value,
      accountNumber: this.fs['accountNumber'].value,
      ifscCode: this.fs['ifscCode'].value.toUpperCase(),
      bankId: this.fs['bankId'].value,
      AttachDoc: this.imageBase64,
      accountVerified:
        this.isEdit == true ? this.partnerAccDetail?.accountVerified : 'YES',
      remarks: this.fs['remarks'].value,
      reason: this.fs['reason'].value,
      status: this.fs['status'].value,
      userby: this.currentUser.userCode.toUpperCase(),
      mobileNumber: this.fs['mobileNumber'].value,
    };
    this.partnerService
      .savePartnerAccount(payload)
      .subscribe((response: any) => {
        if (response[0].responseCode == '00') {
          this.searchPartnerAddAccount();
          this.toastr.success(response[0].responseMessage);
          this.formGroupSave.reset();
          this.partnerCode = '';
          this.isSubmitFreeze = false;
          // this.isShow = false;
          this.submittedsave = false;
          this.isAccountAddFormVisible = !this.isAccountAddFormVisible;
          this.isShowList = !this.isShowList;
        }
      });
  }

  showDetailsForm() {
    this.isAccountAddFormVisible = !this.isAccountAddFormVisible;
    // this.isEdit = false;
    this.isShowList = !this.isShowList;
    this.formGroupSave.reset();
    this.submittedsave = false;
    this.fs['bankId'].setValue('');
    this.fs['mobileNumber'].setValue('');
    this.fs['bankId'].updateValueAndValidity();
    this.fs['status'].setValue('A');
    this.fs['status'].updateValueAndValidity();
    if (this.currentUser.userType != 0) {
      this.fs['reason'].disable();
      this.fs['status'].disable();
      // this.f['userCode'].setValue(this.currentUser.userCode);
      // this.f['userCode'].disable();
    }
    this.fso['otp'].setValue('');
    if (this.isEdit == false)
      this.fs['receipt'].addValidators(Validators.required);
    else this.fs['receipt'].removeValidators(Validators.required);
  }
  resendOtp() {
    const data = {
      logId: 0,
      userId: this.currentUser.userId,
      agencyId: 0,
      mobile: this.currentUser.mobile,
      otp: '',
      srcType: '2FA',
      reqType: 'A',
    };
    this.auth.sendOTPCode(data).subscribe((res: any) => {
      if (res) {
        //this.message = res.description;
      }
    });
  }

}
