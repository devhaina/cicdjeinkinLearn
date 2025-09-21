import { Component, TemplateRef, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { TransferCcViewType } from 'src/app/core/models/transfercc-viewtype.enum';
import { CommonService } from 'src/app/core/services/common.service';
import { TransferCcService } from 'src/app/core/services/transfer-cc/transfer-cc.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { environment } from 'src/environments/environment';
import * as easebuzz from "src/assets/scripts/easebuzz";
import { MessageService } from 'src/app/core/services/message.service';
import { ServiceModel, serviceProp } from 'src/app/core/models/servicemodel';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import printJS from 'print-js';
import { PgCommissionSetupService } from 'src/app/core/services/pg-commission-setup/pg-commission-setup.service';

@Component({
  selector: 'app-transfer-cc',
  templateUrl: './transfer-cc.component.html',
  styleUrls: ['./transfer-cc.component.css']
})
export class TransferCcComponent {
  submitted: boolean = false;
  searchSenderForm: FormGroup;
  enrollForm: FormGroup;
  valOTPForm: FormGroup;
  cardForm: FormGroup;
  accountForm: FormGroup;
  transferForm: FormGroup;
  currentUser: any;
  @ViewChild("otpdialog") otpDialog: TemplateRef<any>;
  @ViewChild("addCardDialog") addCardDialog: TemplateRef<any>;
  @ViewChild("addAccountDialog") addAccountDialog: TemplateRef<any>;
  @ViewChild("txnSuccessDialog") txnSuccessDialog: TemplateRef<any>;
  @ViewChild("verifyAccountTxnDialog") verifyAccountTxnDialog: TemplateRef<any>;
  @ViewChild("transferCcRecieptDialog") transferCcRecieptDialog: TemplateRef<any>;
  columnDefs: any;
  components: { actionItemsAgGrid: typeof ActionItemsAgGridComponent; };
  columnDefs_account: any;
  rowData: any;
  viewType = TransferCcViewType
  viewState: number;
  isDisabled: boolean = false;
  enrolledUser: any;
  cardList: any;
  bankList: any;
  file: File;
  fileName: any;
  imageBase64: any;
  selectedCard: any;

  accountList: any;
  selectedAccount: any;
  amountInWords: any;
  chargeData: any;
  txnResponse: any;
  pgResponse: any;
  transferCcTxnResponse: any;
  transferCcTxnDetails: any;
  cardTypeList: any;
  pgServiceList: any;
  extraCharge: number = 0;
  serviceList: any;

  constructor(
    private formBuilder: FormBuilder,
    private toastr: ToastrService,
    private commonService: CommonService,
    private transferCcService: TransferCcService,
    private modal: NgbModal,
    private msg: MessageService,
    private transactionsService: TransactionsService,
    private commissionsrvc: PgCommissionSetupService
  ) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  ngOnInit() {
    this.viewState = this.viewType.search;
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.initializeSearchSenderForm();
    this.initializeEnrollForm();
    this.initializeValOTPForm();
    this.initializeCardTable();
    this.initializeCardForm();
    this.initializeAccountForm();
    this.initializeAccountable();
    this.initializeTransferForm();

    this.pgServiceList = [
      {
        serviceId: environment.ServiceIds.pgServiceId,
        serviceName: 'Payment Gateway E1'
      },
      {
        serviceId: environment.ServiceIds.autoPePgServiceId,
        serviceName: 'Payment Gateway NU2'
      }
    ];
  }

  changeUser() {
    this.viewState = TransferCcViewType.search;
    this.searchSenderForm.reset();
  }

  initializeSearchSenderForm() {
    this.searchSenderForm = this.formBuilder.group({
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]]
    });
  }

  initializeEnrollForm() {
    this.enrollForm = this.formBuilder.group({
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      name: ['', [Validators.required, Validators.maxLength(20)]]
    });
  }

  initializeValOTPForm() {
    this.valOTPForm = this.formBuilder.group({
      otp: ['', [Validators.required, Validators.maxLength(6)]]
    });
  }

  initializeCardForm() {
    this.cardForm = this.formBuilder.group({
      cardNumber: ['', [Validators.required, Validators.maxLength(4)]],
      bankId: ['', [Validators.required]],
      cardExpiry: ['', [Validators.required, this.expiryValidator]],
      nameOnCard: ['', [Validators.required]],
      cardTypeId: ['', [Validators.required]],
      cardImage: ['', [Validators.required]],
      cardImage2: ['']
    });
  }

  resetCardForm(){
    if (this.cardForm.touched) {
      this.cardForm.reset();
      this.cf['bankId'].setValue('');
      this.cf['cardTypeId'].setValue('');
    }
  }

  expiryValidator(control: AbstractControl) {
    const regex = /^(0[1-9]|1[0-2])\/\d{2}$/;
    const value = control.value;

    if (!regex.test(value)) return { invalidFormat: true };

    const [month, year] = value.split('/').map(Number);
    const now = new Date();
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;

    if (year < currentYear || (year === currentYear && month < currentMonth)) {
      return { expired: true };
    }

    return null;
  }

  initializeAccountForm() {
    this.accountForm = this.formBuilder.group({
      accountNumber: ['', [Validators.required, Validators.pattern(environment.regex.accountNumber)]],
      ifscCode: ['', [Validators.required, Validators.pattern(environment.regex.ifsc), Validators.maxLength(11)]],
      bankId: ['', [Validators.required]],
      accountHolderName: ['']
    });
  }

  resetAccountForm(){
    if (this.accountForm.touched) {
      this.accountForm.reset();
      this.af['bankId'].setValue('');
    }
  }

  initializeTransferForm() {
    this.transferForm = this.formBuilder.group({
      amount: ['', [Validators.required, Validators.pattern(environment.regex.numberOnly)]],
      extraCharge: ['0', [Validators.required]],
      serviceId: ['', [Validators.required]],
      walletToAccountServiceId: ['', [Validators.required]],
      remarks: ['']
    });
  }

  resetTransferForm() {
    if (this.transferForm.touched) {
      this.transferForm.reset();
      this.tf['extraCharge'].setValue('0');
      this.tf['serviceId'].setValue('');
      this.tf['walletToAccountServiceId'].setValue('');
      this.chargeData = null;
      this.amountInWords = '';
    }
  }

  initializeCardTable() {
    this.columnDefs = [
      {
        headerName: "Action", field: "id", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.selectCard.bind(this), label: 'SELECT'
        }
      },
      { headerName: "Card Number", field: "cardNumber" },
      { headerName: "Bank Name", field: "bankName" },
      { headerName: "Card Expiry", field: "cardExpiry" },
      { headerName: "NameOnCard", field: "nameOnCard" },
      { headerName: "Card Type", field: "cardType" },
      { headerName: "Status", field: "statusName" },
      { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Last Modified Date", field: "lastModifiedOn", valueFormatter: this.commonService.dateFormatter }
    ];
  }

  initializeAccountable() {
    this.columnDefs_account = [
      {
        headerName: "Action", field: "id", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.selectAccount.bind(this), label: 'SELECT'
        }
      },
      { headerName: "Account Number", field: "accountNumber" },
      { headerName: "Bank Name", field: "bankName" },
      { headerName: "IFSC", field: "ifscCode" },
      {
        headerName: "A/c Verify", field: "accountVerified", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.verifyAccount.bind(this), label: 'TccAccVerify'
        }
      },
      { headerName: "AccountHolderName", field: "accountHolderName" },
      { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
    ];
  }

  selectCard(data: any, action?: any) {
    if (!data.rowData.isActive) {
      this.toastr.warning(`Card Number:${data.rowData.cardNumber } is blocked by administrator.`);
      return;
    }
    if (data.rowData.status === 'A') {
      this.selectedCard = data.rowData;
      this.getAccountList();
      this.viewState = TransferCcViewType.accountlist;
    } else {
      this.toastr.warning('Card Number:' + data.rowData.cardNumber + ' is not approved by administrator.')
    }
  }

  selectAccount(data: any, action?: any) {
    this.resetTransferForm();

    if (!data.rowData.isActive) {
      this.toastr.warning(`Account Number:${data.rowData.accountNumber} is blocked by administrator.`);
      return;
    }

    if (data.rowData.accountVerified === 'YES') {
      if (data.rowData.accountHolderName.trim().toLowerCase() === this.selectedCard.nameOnCard.trim().toLowerCase()
      || data.rowData.specialApproval===true) {
        this.selectedAccount = data.rowData;
        this.viewState = TransferCcViewType.transfer;
        this.getServicesForTransferCc();
      } else {
        this.toastr.warning('Account Holder Name:' + data.rowData.accountHolderName + ' does not match with Name on Card :' + this.selectedCard.nameOnCard);
      }
    } else {
      this.toastr.warning('Account Number:' + data.rowData.accountNumber + ' is not verified.');
    }
  }

  verifyAccount(data: any, action?: any) {
    this.selectedAccount = data.rowData;
    this.msg.showMessage('Warning', {
      body: 'To verify your a/c you will get charge of 4 rupees, are you sure to want to continue?',
      callback: this.CallBackMethod,
      caller: this,
      isConfirmation: true,
      btnText: 'Yes',
      cancelBtnText: 'No',
      IsCancel: false
    })
  }

  get f() {
    return this.searchSenderForm.controls;
  }
  get ef() {
    return this.enrollForm.controls;
  }
  get fso() {
    return this.valOTPForm.controls;
  }
  get cf() {
    return this.cardForm.controls;
  }

  get af() {
    return this.accountForm.controls;
  }

  get tf() {
    return this.transferForm.controls;
  }


  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  numberAndDecimalOnly(event: any): boolean {
    return this.commonService.numberAndDecimalOnly(event);
  }

  changeView(viewType: number) {
    this.viewState = viewType;
  }

  back() {
    this.submitted = false;
    switch (this.viewState) {
      case TransferCcViewType.enroll:
        this.viewState = TransferCcViewType.search;
        break;
      case TransferCcViewType.cardlist:
        this.viewState = TransferCcViewType.search;
        break;
      case TransferCcViewType.accountlist:
        this.viewState = TransferCcViewType.cardlist;
        break;
      case TransferCcViewType.transfer:
        this.viewState = TransferCcViewType.accountlist;
        break;
      default:
        this.viewState = TransferCcViewType.search;
    }
  }

  //-----Search User------
  searchSender() {
    this.submitted = true;

    if (this.searchSenderForm.invalid) {
      return false;
    }

    if (this.commonService.repetativeMobileCheck(this.f['mobile'].value)) {
      this.toastr.warning('Invalid Customer Mobile.');
      return false;
    }

    const payload = {
      partnerId: this.currentUser.userId,
      mobileNumber: this.f['mobile'].value
    }

    this.transferCcService.search(payload).subscribe((response: any) => {
      this.submitted = false;
      if (response.status) {
        this.enrolledUser = response.data;
        this.viewState = TransferCcViewType.cardlist;
        this.getCardList();
      } else {
        this.toastr.error(response.message);
      }
    });
  }

  //--------Enroll-------------
  enroll() {
    this.submitted = true;
    if (this.enrollForm.invalid) {
      return false;
    }

    if (this.commonService.repetativeMobileCheck(this.f['mobile'].value)) {
      this.toastr.warning('Invalid Customer Mobile.');
      return false;
    }

    const payload = {
      partnerId: this.currentUser.userId,
      mobileNumber: this.ef['mobile'].value,
      name: this.ef['name'].value,
      otp: this.fso['otp'].value
    }

    this.transferCcService.enroll(payload).subscribe((response: any) => {
      if (response.status) {
        if (response.statusCode === 1005) {
          this.submitted = false;
          this.isDisabled = true;
          this.modal.open(this.otpDialog, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
          setTimeout(() => {
            this.isDisabled = false;
          }, 5000);
        } else {
          this.close();
          this.enrolledUser = response.data;
          this.viewState = TransferCcViewType.cardlist;
          this.getCardList();
        }
      } else {
        this.toastr.error(response.message);
      }
    });
  }
  //------validateOTP------
  validateOTP() {
    this.submitted = true;
    if (this.valOTPForm.invalid) {
      return false;
    }
    this.enroll();
  }

  //--------GetCardList-----
  getCardList() {
    const payload = {
      partnerId: this.currentUser.userId,
      enrollId: this.enrolledUser.enrollId
    }

    this.transferCcService.getCardList(payload).subscribe((response: any) => {
      this.submitted = false;
      if (response.status) {
        this.cardList = response.data;
      } else {
        this.toastr.error(response.message);
      }
    });
  }

  //------addCard------
  addCard() {
    this.submitted = true;
    if (this.cardForm.invalid) {
      return false;
    }

    const payload = {
      enrollId: this.enrolledUser.enrollId,
      partnerId: this.currentUser.userId,
      cardNumber: this.cf['cardNumber'].value,
      bankId: this.cf['bankId'].value,
      cardExpiry: this.cf['cardExpiry'].value,
      nameOnCard: this.cf['nameOnCard'].value,
      cardTypeId: this.cf['cardTypeId'].value,
      cardImage: this.cf['cardImage'].value,
      cardImage2: this.cf['cardImage2'].value
    }

    this.transferCcService.addCard(payload).subscribe((response: any) => {
      this.submitted = false;
      if (response.status) {
        this.toastr.success(response.message);
        this.getCardList();
        this.close();
      } else {
        this.toastr.error(response.message);
      }
    });

  }

  //--------GetAccountList-----
  getAccountList() {
    const payload = {
      partnerId: this.currentUser.userId,
      enrollId: this.enrolledUser.enrollId,
      cardId: this.selectedCard.cardId
    }

    this.transferCcService.getAccountList(payload).subscribe((response: any) => {
      this.submitted = false;
      if (response.status) {
        this.accountList = response.data;
      } else {
        this.toastr.error(response.message);
      }
    });
  }

  //------addAccount------
  addAccount() {
    this.submitted = true;
    if (this.accountForm.invalid) {
      return false;
    }

    const payload = {
      enrollId: this.enrolledUser.enrollId,
      partnerId: this.currentUser.userId,
      cardId: this.selectedCard.cardId,
      accountNumber: this.af['accountNumber'].value,
      bankId: this.af['bankId'].value,
      ifscCode: this.af['ifscCode'].value,
      accountHolderName: this.af['accountHolderName'].value
    }

    this.transferCcService.addAccount(payload).subscribe((response: any) => {
      this.submitted = false;
      if (response.status) {
        this.toastr.success(response.message);
        this.getAccountList();
        this.close();
      } else {
        this.toastr.error(response.message);
      }
    });
  }

  //-------Transfer--------
  transfer() {
    this.submitted = true;
    if (this.transferForm.invalid) {
      return false;
    }

    if (this.tf['amount'].value < 100) {
      this.toastr.warning('Minimum amount should be Rs. 100');
      return false;
    }

    var payload = {
      enrollId: this.enrolledUser.enrollId,
      partnerId: this.currentUser.userId,
      partnerMobile: this.currentUser.mobile,
      partnerEmail: this.currentUser.email,
      partnerName: this.currentUser.userName,

      accountNumber: this.selectedAccount.accountNumber,
      ifscCode: this.selectedAccount.ifscCode,
      accountHolderName: this.selectedAccount.accountHolderName,
      accountBankName: this.selectedAccount.bankName,

      nameOnCard: this.selectedCard.nameOnCard,
      cardNumber: this.selectedCard.cardNumber,
      bankName: this.selectedCard.bankName + '/' + this.selectedCard.cardType,

      amount: this.tf['amount'].value,
      pgCharge: this.chargeData.pgCharge,
      walletToAccountCharge: this.chargeData.walletToAccountCharge,
      extraCharge: this.chargeData.extraCharge,
      pgServiceId: this.tf['serviceId'].value,
      walletToAccountServiceId: this.tf['walletToAccountServiceId'].value,
      status: 'P',
      remarks: this.tf['remarks'].value,
      redirectUri: environment.Setting.BaseUrl + '/wallet/transfer-cc'
    }

    this.transferCcService.initiateTransferCcTxn(payload).subscribe((response: any) => {
      if (response.status) {
        this.toastr.success(response.message);
        this.transferCcTxnResponse = response.data;
        if (payload.pgServiceId === environment.ServiceIds.pgServiceId) {
          this.initiateEaseBuzzPayment(response.data.easeBuzzInitiatePaymentData);
        } else {
          window.location.href = response.data.checkoutUrl;
        }
      } else {
        this.toastr.error(response.message);
      }
    });
  }

  initiateEaseBuzzPayment(data: any) {
    var response = JSON.parse(data);
    easebuzz.initiateEaseBuzzPayment(response.data.split('/')[4], this.callback, this);
  }

  callback(response: any, caller: any) {
    caller.pgResponse = response;
    caller.viewState = TransferCcViewType.search;
    caller.modal.open(caller.txnSuccessDialog, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
  }

  calculateCharge() {
    if (this.transferForm.invalid) {
      return false;
    }

    if (!this.tf['serviceId'].value || !this.tf['amount'].value || this.tf['amount'].value < 100
      || !this.tf['extraCharge'].value || this.tf['extraCharge'].value =='.'
    ) {
      this.chargeData = null;
      return;
    }

    var payload = {
      partnerId: this.currentUser.userId,
      amount: this.tf['amount'].value,
      extraCharge:this.tf['extraCharge'].value,
      bankName: this.selectedCard.bankName + '/' + this.selectedCard.cardType,
      pgServiceId: this.tf['serviceId'].value,
      walletToAccountServiceId: this.tf['walletToAccountServiceId'].value
    }

    this.transferCcService.calculateCharge(payload).subscribe((response: any) => {
      if (response.status) {
        this.toastr.success(response.message);
        this.chargeData = response.data;
      } else {
        this.toastr.error(response.message);
      }
    });
  }

  numberToWords(event: any) {
    this.amountInWords = this.commonService.numberToWords(event);
  }

  //-----banklist----
  getBankList() {
    const payload = { id: 0, status: '', listfor: 9 };
    this.commonService.getMasterData(payload).subscribe((result: any) => {
      if (result != null) {
        this.bankList = result;
      }
    })
  }

  handleFileInput(files: any, type: number) {
    this.file = files.target.files[0];
    if (this.file && this.commonService.isValidFile(this.file.name)) {
      this.fileName = this.file.name;
      var myReader: FileReader = new FileReader();
      myReader.onloadend = (e) => {
        this.imageBase64 = (myReader.result)?.toString().split(',')[1];

        if (type === 1) {
          this.cf['cardImage'].setValue(this.imageBase64);
        } else {
          this.cf['cardImage2'].setValue(this.imageBase64);
        }
      }
      myReader.readAsDataURL(this.file);
    } else {
      this.toastr.warning('Please upload valid file.');
    }
  }

  close() {
    this.valOTPForm.reset();
    this.modal.dismissAll();
  }

  openAddCardDialog() {
    this.getBankList();
    this.getPGCardTypeList();
    this.resetCardForm();
    this.submitted = false;
    this.modal.open(this.addCardDialog, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
  }

  openAddAccountDialog() {
    this.getBankList();
    this.submitted = false;
    this.resetAccountForm();
    this.modal.open(this.addAccountDialog, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
  }

  CallBackMethod(modelRef: NgbModalRef, Caller: TransferCcComponent) {
    //Caller.isVerifyAcc = true;
    Caller.submit();
  }

  submit() {
    var ServiceProp = new serviceProp();
    var model = new ServiceModel();
    ServiceProp.partnerId = this.currentUser.userId;
    ServiceProp.serviceId = environment.ServiceIds.subexAccVerServiceId;
    ServiceProp.agencyId = 0;
    ServiceProp.transType = 'D';
    ServiceProp.transDesc = '';
    ServiceProp.transAmt = 4
    ServiceProp.transfees = 0;
    ServiceProp.status = 'P';
    ServiceProp.udf1 = this.enrolledUser.mobileNumber;
    ServiceProp.udf2 = this.selectedAccount.accountNumber;
    ServiceProp.udf3 = 'IMPS' + '/' + this.selectedAccount?.bankName + '/' + this.selectedAccount?.ifscCode;
    ServiceProp.udf4 = 'TransferCC';
    ServiceProp.udf5 = this.selectedAccount?.accountHolderName;
    ServiceProp.udf6 = this.selectedAccount?.accountId;
    ServiceProp.udf7 = this.selectedAccount?.bankId;
    ServiceProp.udf8 = this.currentUser.userCode.toUpperCase();
    ServiceProp.transVia = 'W';
    const payload = model.getTransactionpayload(ServiceProp);
    this.transactionsService.newTransaction(payload).subscribe({
      next: (response: any) => {
        if (response && response[0].statusName == 'Failed') {
          this.txnResponse = response[0];
          this.modal.open(this.verifyAccountTxnDialog, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
        } else {
          this.txnResponse = response[0];
          this.modal.open(this.verifyAccountTxnDialog, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
          this.getAccountList();
        }
      }
    })
  }

  PrintDiv(elementId: any) {
    printJS({ printable: elementId, type: 'html', base64: false, targetStyles: ['*'] });
  }

  openTransferCcTxnDialog() {
    this.getTransferCcTxnById();
    this.modal.open(this.transferCcRecieptDialog, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
  }

  getTransferCcTxnById() {
    this.transferCcService.getTransferCcTxnById(this.transferCcTxnResponse.transferCcTxnId).subscribe((response: any) => {
      if (response.status) {
        this.toastr.success(response.message);
        this.transferCcTxnDetails = response.data;
      } else {
        this.toastr.error(response.message);
      }
    });
  }

  getPGCardTypeList() {
    this.commissionsrvc.getPGCardTypeList().subscribe((result: any) => {
      if (result.status) {
        this.cardTypeList = result.data;
      } else {
        this.toastr.error(result.message)
      }
    });
  }

  getServicesForTransferCc() {
    this.transferCcService.getServicesForTransferCc().subscribe((result: any) => {
      if (result) {
        this.serviceList = result;
      }
    });
  }
}
