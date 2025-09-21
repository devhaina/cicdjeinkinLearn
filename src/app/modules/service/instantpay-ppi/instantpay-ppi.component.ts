import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ServiceModel, serviceProp } from 'src/app/core/models/servicemodel';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { BioMatricCaptureService } from 'src/app/core/services/biomatric-capture.service';
import { CommonService } from 'src/app/core/services/common.service';
import { InstantpayPpiService } from 'src/app/core/services/instantpay-ppi/instantpay-ppi.service';
import { MessageService } from 'src/app/core/services/message.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { DmtTransactionReceiptComponent } from 'src/app/shared/reports/dmt-transaction-receipt/dmt-transaction-receipt.component';
import { environment } from 'src/environments/environment';


@Component({
  selector: 'app-instantpay-ppi',
  templateUrl: './instantpay-ppi.component.html',
  styleUrls: ['./instantpay-ppi.component.css']
})
export class InstantpayPpiComponent {
  submitted: boolean = false;
  searchSenderForm: FormGroup;
  addSenderForm: FormGroup;
  addBeneForm: FormGroup;
  masterData = { id: 0, status: 'A', listfor: 0 };
  companyAcc: any;
  columnDefs: any;
  components: { actionItemsAgGrid: typeof ActionItemsAgGridComponent; };
  rowData: any;
  currentUser: any;
  senderDetail: any = [];
  isAddSender: boolean = false;
  isValidateProfile: boolean = false;
  counter: number;
  otpText: string = "Send OTP";
  bankList: any;
  senderId: number = 0;
  beneficiaryList: any;
  beneTxnDetails: any;
  beneSelectedTxnMode: any;
  txnamount: any = '';
  senderMobile: any;
  senderName: any;
  txnFees: any;
  referenceKey: any;
  beneficiaryId: any;
  @ViewChild("content") modalContent: TemplateRef<any>;
  @ViewChild("content1") modalContent1: TemplateRef<any>;
  @ViewChild("template") modalContent2: TemplateRef<any>;
  @ViewChild("valOTP") valOTP: TemplateRef<any>;
  isDisabled: boolean = false;
  amountInWords: any;
  accLength: any = 0;
  isVerifyAcc: boolean = false;
  verifyAmount = 4;
  verifyAccResponse: any;
  isConfirmSubmit: boolean;
  valOTPForm: FormGroup;
  isDeleteBene: boolean;

  isKycRequired: boolean = false;
  kycSenderForm: FormGroup;
  biometricDeviceList: any;
  biometricdata: any;
  latitude: any = '';
  longitude: any = '';

  pidOptionWadh: any = '';
  isVerifyBeneReg: boolean = false;
  isVerifyBeneDelete: boolean = false;
  isMakePayment: boolean = false;;

  constructor(private formBuilder: FormBuilder, private toastr: ToastrService,
    private commonService: CommonService,
    private transactionsService: TransactionsService,
    private instantpayPpiService: InstantpayPpiService,
    private auth: AuthenticationService,
    private modal: NgbModal,
    private msg: MessageService,
    private biomatric: BioMatricCaptureService) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }

    this.biometricDeviceList = this.commonService.biometricDeviceList;
  }

  ngOnInit() {

    this.getUserLocation();

    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');

    this.searchSenderForm = this.formBuilder.group({
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]]
    });
    this.addSenderForm = this.formBuilder.group({
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      aadhaarNumber: ['', [Validators.required, Validators.maxLength(12), Validators.minLength(12)]],
      pancard: ['', [Validators.required, Validators.maxLength(10), Validators.minLength(10)]]
    });
    //-------Build Kyc form--------
    this.kycSenderForm = this.formBuilder.group({
      devicetype: ['', [Validators.required]]
    });

    this.addBeneForm = this.formBuilder.group({
      beneficiaryMobileNumber: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      remitterMobileNumber: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      name: ['', [Validators.required, Validators.pattern(environment.regex.textOnly), Validators.minLength(3)]],
      bankId: ['', [Validators.required]],
      accountNumber: ['', [Validators.required, Validators.pattern(environment.regex.accountNumber)]],
      ifsc: ['', [Validators.required, Validators.pattern(environment.regex.ifsc), Validators.maxLength(11)]]
    });
    this.valOTPForm = this.formBuilder.group({
      otp: ['', [Validators.required, Validators.maxLength(6)]]
    })
    this.columnDefs = [
      {
        headerName: "Action", field: "id", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'DMT'
        }
      },
      { headerName: "Bene Name", field: "name" },
      { headerName: "Account No.", field: "account" },
      { headerName: "Bank Name", field: "bank" },
      { headerName: "IFSC", field: "ifsc" },
      {
        headerName: "A/c Verify", field: "verificationDt", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'DMTAccVerify'
        }
      },
      {
        headerName: "Delete", field: "id", cellRenderer: 'actionItemsAgGrid',
        cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'Delete_InstantPay'
        }
      }
    ];
  }

  get f() {
    return this.searchSenderForm.controls;
  }
  get fs() {
    return this.addSenderForm.controls;
  }
  get fso() {
    return this.valOTPForm.controls;
  }
  get fb() {
    return this.addBeneForm.controls;
  }
  get kycf() {
    return this.kycSenderForm.controls;
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }
  getBeneBank() {
    this.instantpayPpiService.IBankList().subscribe((result: any) => {
      if (result.data != null) {
        this.bankList = result.data;
      }
    })
  }
  searchSender() {
    this.submitted = true;
    if (this.searchSenderForm.invalid) {
      return false;
    }
    if (this.commonService.repetativeMobileCheck(this.f['mobile'].value)) {
      this.toastr.warning('Invalid Customer Mobile.');
      return false;
    }
    let otp = '';
    let referenceKey = '';
    if (this.isValidateProfile) {
      otp = this.fso['otp'].value;
      referenceKey = this.referenceKey
    }

    let payload = {
      mobile: this.f['mobile'].value,
      referenceKey: referenceKey,
      otp: otp
    }

    this.instantpayPpiService.GetIRemitterDetails(payload).subscribe((response: any) => {
      this.fs['mobile'].setValue(this.f['mobile'].value);
      this.fb['remitterMobileNumber'].setValue(this.f['mobile'].value);
      this.fb['remitterMobileNumber'].disable();
      if (response.statuscode == 'TXN') {
        this.senderDetail.push(response.data);
        this.isAddSender = false;
        this.isValidateProfile = false;
        this.beneficiaryList = response.data.beneficiaries;
        this.pidOptionWadh = response.data.pidOptionWadh;
        this.referenceKey = response.data.referenceKey;
        this.toastr.success(response.status);
        this.modal.dismissAll();
      } else if (response.statuscode == 'RNF') {
        this.isAddSender = true;
        this.isValidateProfile = false;
        this.senderDetail = [];
        this.senderId = 0;
        this.referenceKey = response.data.referenceKey;
        this.pidOptionWadh = response.data.pidOptionWadh;
        this.toastr.success(response.status);
        this.modal.dismissAll();
      } else if (response.statuscode == 'OTP') {
        this.isAddSender = false;
        this.isValidateProfile = true;
        this.senderDetail = [];
        this.senderId = 0;
        this.referenceKey = response.data.referenceKey;
        this.pidOptionWadh = response.data.pidOptionWadh;
        this.toastr.success(response.status);
        this.openOtpDialog();
      }
      else {
        this.toastr.error(response.status);
      }
    })
    this.submitted = false;
  }
  back() {
    this.isAddSender = false;
    this.senderDetail = [];
    this.addSenderForm.reset();
    this.valOTPForm.reset();
  }
   
  openOtpDialog(){
    this.valOTPForm.reset();
    this.modal.open(this.valOTP, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
  }


  getOTP() {
    const data = {
      "logId": 0,
      "userId": this.currentUser.userId,
      "agencyId": 1,
      "mobile": this.fs['mobile'].value,
      "otp": "",
      "srcType": "DMT1",
      "reqType": "A"
    }
    this.auth.sendOTPCode(data).subscribe((res: any) => {
      if (res && res.responseCode == '00') {
        this.toastr.success(res.responseMessage);
      }
      this.startCountdown(30);
    })
  }

  startCountdown(seconds: number) {
    this.counter = seconds;
    this.otpText = '';
    const interval = setInterval(() => {
      this.counter--;

      if (this.counter == 0) {
        clearInterval(interval);
        this.otpText = "Resend OTP";
      }
    }, 1000);
  }

  addSender() {
    this.submitted = true;
    if (this.addSenderForm.invalid) {
      return false;
    }

    const payload = {
      "mobile": this.fs['mobile'].value,
      "aadhaarNumber": this.fs['aadhaarNumber'].value,
      "pancard": this.fs['pancard'].value,
      "referenceKey": this.referenceKey,
    }
    this.instantpayPpiService.addIRemitter(payload).subscribe((response: any) => {
      if (response.statuscode == 'OTP') {
        this.openOtpDialog();
        this.referenceKey = response.data.referenceKey;
        this.toastr.success(response.status);
        // this.searchSender();
      } else {
        this.toastr.warning(response.status);
      }
    })
    this.submitted = false;
  }



  addBene() {
    this.submitted = true;
    if (this.addBeneForm.invalid) {
      return false;
    }
    const payload = {
      "beneficiaryMobileNumber": this.fb['beneficiaryMobileNumber'].value,
      "remitterMobileNumber": this.fb['remitterMobileNumber'].value,
      "accountNumber": this.fb['accountNumber'].value,
      "ifsc": this.fb['ifsc'].value.toUpperCase(),
      "bankId": this.fb['bankId'].value,
      "name": this.fb['name'].value,
      "referenceKey": this.referenceKey
    }
    this.instantpayPpiService.IBeneReg(payload).subscribe((response: any) => {
      if (response && response.statuscode == 'TXN') {
        this.toastr.success(response.status);
        this.searchSender();
        this.addBeneForm.reset();
        this.close();
        //this.referenceKey = response.data.referenceKey;
       // this.beneficiaryId = response.data.beneficiaryId;
        //this.isVerifyBeneReg = true;
        //this.modal.open(this.valOTP, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
      } else {
        this.toastr.warning(response.status);
      }
    })
    this.submitted = false;
  }

  openActionItems(data: any, action?: any) {
    this.txnFees = '';
    this.txnamount = '';
    this.amountInWords = '';
    this.beneTxnDetails = data.rowData;
    if (action == 'IMPS' || action == 'NEFT') {
      this.beneSelectedTxnMode = action;
      this.modal.open(this.modalContent1, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    } else if (action == 'Verify A/c') {
      this.msg.showMessage('Warning', {
        body: 'To verify your a/c you will get charge of 4 rupees, are you sure to want to continue?',
        callback: this.VerifyAccCallBackMethod,
        caller: this,
        isConfirmation: true,
        btnText: 'Yes',
        cancelBtnText: 'No',
        IsCancel: false
      })
    } else if (action == 'Delete') {
      this.msg.showMessage('Warning', {
        body: 'are you sure to delete bene details?',
        callback: this.BeneDelete,
        caller: this,
        isConfirmation: true,
        btnText: 'Yes',
        cancelBtnText: 'No',
        IsCancel: false
      })
    }
  }

  BeneDelete(modelRef: NgbModalRef, Caller: InstantpayPpiComponent) {
    const payload = {
      "mobile": Caller.senderDetail[0]?.mobileNumber,
      "beneId": Caller.beneTxnDetails.id,
      "referenceKey": Caller.referenceKey
    }
    Caller.instantpayPpiService.IBeneDelete(payload).subscribe((res: any) => {
      if (res && res.statuscode == 'OTP') {
        Caller.toastr.success(res.status);
        Caller.valOTPForm.reset();
        Caller.modal.open(Caller.valOTP, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
        Caller.referenceKey = res.data.referenceKey;
        Caller.beneficiaryId = res.data.beneficiaryId;
        Caller.isVerifyBeneDelete = true;
        // Caller.searchSender();
      }else if (res && res.statuscode == 'TXN') {
        Caller.toastr.success(res.status);
        Caller.searchSender();
      }else {
        Caller.toastr.error(res.status);
      }
    })
  }

  VerifyAccCallBackMethod(modelRef: NgbModalRef, Caller: InstantpayPpiComponent) {
    Caller.isVerifyAcc = Caller.isConfirmSubmit == true ? false : true;
    Caller.txnamount = 4;
    Caller.sendIPayTransactionOTP();
  }

  CallBackMethod(modelRef: NgbModalRef, Caller: InstantpayPpiComponent) {
    Caller.isVerifyAcc = Caller.isConfirmSubmit == true ? false : true;
    //Caller.submit();
    Caller.sendIPayTransactionOTP();
  }

  OpenModel() {
    this.txnamount = '';
    this.getBeneBank();
    this.modal.open(this.modalContent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });

  }
  calculateTxnfees() {
    if (this.txnamount < 100 || this.txnamount > 50000) {
      this.toastr.warning("Transaction amount should be in range from 100 to 50,000");
      this.txnFees = '';
      this.txnamount = '';
      this.amountInWords = '';
      return false;
    }
    this.commonService.dmtTxnFeeByServiceId(this.txnamount,environment.ServiceIds.dmt3ServiceId).subscribe(res => {
      if (res!=null) {
        this.txnFees = res.charge;
      }
    })
  }
  close() {
    this.addBeneForm.reset();
    this.accLength = 0;
    this.fb['remitterMobileNumber'].setValue(this.f['mobile'].value);
    this.fb['remitterMobileNumber'].disable();
    this.valOTPForm.reset();
    this.modal.dismissAll();
  }

  confirmSubmit() {
    if (this.txnamount < 100 || this.txnamount > 50000) {
      this.toastr.warning("Transaction amount should be in range from 100 to 50,000");
      this.txnFees = '';
      this.txnamount = '';
      this.amountInWords = '';
      return false;
    }
    this.isConfirmSubmit = true;
    this.msg.showMessage('Warning', {
      body: 'are you sure to want to continue?',
      callback: this.CallBackMethod,
      caller: this,
      isConfirmation: true,
      btnText: 'Yes',
      cancelBtnText: 'No',
      IsCancel: false
    })
  }

  submit() {
    this.submitted = true;
    if (this.txnamount == '' && this.isVerifyAcc == false) {
      return false;
    }
    if (this.txnamount > this.senderDetail[0].limitAvailable) {
      this.toastr.warning("Sender Limit is insufficient.");
      return false;
    }
    var ServiceProp = new serviceProp();
    var model = new ServiceModel();
    ServiceProp.serviceId = environment.ServiceIds.dmt3ServiceId;
    ServiceProp.agencyId = 0;
    ServiceProp.transType = 'D';
    ServiceProp.transDesc = '';
    ServiceProp.transAmt = this.isVerifyAcc == true ? this.verifyAmount : this.txnamount;
    ServiceProp.transfees = this.txnFees;
    ServiceProp.status = 'P';
    ServiceProp.udf1 = this.senderDetail[0]?.mobileNumber;
    ServiceProp.udf2 = this.beneTxnDetails?.account;
    ServiceProp.udf3 = (this.isVerifyAcc == true ? 'IMPS' : this.beneSelectedTxnMode) + '/' + this.beneTxnDetails?.bank + '/' + this.beneTxnDetails?.ifsc;
    ServiceProp.udf4 = this.senderDetail[0]?.firstName + ' ' + this.senderDetail[0]?.lastName;
    ServiceProp.udf5 = this.beneTxnDetails?.name;
    ServiceProp.udf6 = this.beneTxnDetails?.id;
    ServiceProp.udf7 = this.beneTxnDetails?.id + '/' + this.senderDetail[0]?.pincode;
    ServiceProp.udf8 = this.isVerifyAcc == true ? 'V' : 'T';
    ServiceProp.udf9 = this.beneTxnDetails?.ifsc;
    ServiceProp.udf10 = this.referenceKey;
    ServiceProp.OTP = this.fso['otp'].value;
    ServiceProp.transVia = 'W';
    const payload = model.getTransactionpayload(ServiceProp);
    this.isDisabled = true;
    this.transactionsService.newTransaction(payload).subscribe({
      next: (response: any) => {
        this.submitted = false;
        //this.searchSender();
        if (this.isVerifyAcc == true) {
          this.verifyAccResponse = response[0];
          this.isVerifyAcc = false;
          this.modal.open(this.modalContent2, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
        } else {
          this.close();
          this.openDMTReceipt(response);
          this.isConfirmSubmit = false;
        }
        setTimeout(() => {
          this.isDisabled = false;
        }, 5000);
      }, error: error => {
        this.isDisabled = false;
      }
    })
  }
  openDMTReceipt(data: any) {
    const modalRef = this.modal.open(DmtTransactionReceiptComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    const modalInstance: DmtTransactionReceiptComponent = modalRef.componentInstance;
    modalInstance.dataList = data;
    modalInstance.beneTxnDetails = this.beneTxnDetails;
    modalInstance.senderDetail = this.senderDetail;
    modalInstance.txnMode = this.beneSelectedTxnMode;
    modalInstance.headerText = 'DMT 3';
    data.forEach((e: any) => {
      modalInstance.totalAmt = modalInstance.totalAmt + (e.tranAmount);
    });
    data.forEach((e1: any) => {
      modalInstance.totalFees = modalInstance.totalFees + (e1.tranFee);
    });
  }

  numberToWords(event: any) {
    this.amountInWords = this.commonService.numberToWords(event);
  }
  accountLength(event: any) {
    this.accLength = this.commonService.numberLength(event.target.value);
  }

  validateOTP() {
    this.submitted = true;
    if (this.valOTPForm.invalid) {
      return false;
    }

    if (this.isVerifyBeneReg) {
      this.verifyBeneRegistration();
    } else if (this.isVerifyBeneDelete) {
      this.verifyBeneDelete();
    } else if (this.isMakePayment) {
      this.submit();
    } else if (this.isValidateProfile) {
      this.searchSender();
    }
    else {
      this.verifyRemitterRegistration();
    }

  }

  verifyRemitterRegistration() {
    const payload = {
      "referenceKey": this.referenceKey,
      "otp": this.fso['otp'].value,
      "mobileNumber": this.fs['mobile'].value
    }
    this.instantpayPpiService.remitterRegistrationVerify(payload).subscribe((response: any) => {
      this.submitted = false;
      if (response.statuscode == 'TXN') {
        this.senderDetail.push(response.data);
        this.isAddSender = false;
        this.beneficiaryList = response.data.beneficiaries;
        this.toastr.success('Sender added successfully.');
        this.close();
      } else if (response.statuscode == 'KYC') {
        this.referenceKey = response.data?.referenceKey;
        this.toastr.warning(response.status);
        this.close();
        this.isAddSender = false;
        this.isKycRequired = true;
      }
      else {
        this.toastr.warning(response.status);
      }
    })
  }

  verifyBeneRegistration() {
    const payload = {
      "referenceKey": this.referenceKey,
      "beneficiaryId": this.beneficiaryId,
      "otp": this.fso['otp'].value,
      "remitterMobileNumber": this.fs['mobile'].value
    }
    this.instantpayPpiService.verifyBeneRegistration(payload).subscribe((response: any) => {
      this.submitted = false;
      if (response.statuscode == 'TXN') {
        this.toastr.success(response.status);
        this.close();
        this.searchSender();
        this.isVerifyBeneReg = false;
      } else {
        this.toastr.error(response.status);
      }
    })
  }

  verifyBeneDelete() {
    const payload = {
      "referenceKey": this.referenceKey,
      "beneficiaryId": this.beneficiaryId,
      "otp": this.fso['otp'].value,
      "remitterMobileNumber": this.fs['mobile'].value
    }
    this.instantpayPpiService.verifyBeneDelete(payload).subscribe((response: any) => {
      this.submitted = false;
      if (response.statuscode == 'TXN') {
        this.toastr.success(response.status);
        this.close();
        this.beneficiaryList = response.data;
        this.isVerifyBeneDelete = false;
      } else {
        this.toastr.error(response.status);
      }
    })
  }

  getGlobleIFSC(event: any) {
    this.fb['ifsc'].setValue(this.bankList.filter((x: any) => x.bankId == event)[0].ifscGlobal)
  }

  ScanAndSubmit() {
    this.submitted = true;
    if (this.kycSenderForm.invalid) {
      return false;
    }

    if (this.kycf['devicetype'].value == 'Morpho') {
      this.biomatric.CaptureMor(this.callback, this, 0, this.pidOptionWadh);
    }
    if (this.kycf['devicetype'].value == 'Mantra') {
      this.biometricdata = this.biomatric.discoverAvdm(0, this.pidOptionWadh);
      if (this.biometricdata && this.biometricdata['statusCode'] == '0') {
        this.doSenderKyc();
      } else {
        this.toastr.warning('Unable to capture biomatric data. Please try again.');
      }
    }
  }

  doSenderKyc() {
    let payload = {
      mobileNumber: this.fs['mobile'].value,
      latitude: this.latitude,
      longitude: this.longitude,
      biometricdata: this.biometricdata.result,
      referenceKey: this.referenceKey
    };

    this.instantpayPpiService.instantPayRemitterKyc(payload).subscribe((response: any) => {

      if (response.statuscode == 'TXN') {
        this.isKycRequired = false;
        this.searchSender();
      } else {
        this.toastr.error(response.status);
      }
    })
    this.submitted = false;
  }

  callback(response: any, caller: any) {
    caller.biometricdata = response;
    if (caller.biometricdata && caller.biometricdata['statusCode'] == '0') {
      caller.doSenderKyc();
    } else {
      caller.toastr.warning('Unable to capture biomatric data. Please try again.');
    }
  }

  getUserLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(position => {
        this.latitude = position.coords.latitude;
        this.longitude = position.coords.longitude;
      });
    } else {
      console.log("User not allow")

    }
  }

  sendIPayTransactionOTP() {
    this.submitted = true;
    if (this.txnamount == '' && this.isVerifyAcc == false) {
      return false;
    }
    if (this.txnamount > this.senderDetail[0].limitAvailable) {
      this.toastr.warning("Sender Limit is insufficient.");
      return false;
    }
    const payload = {
      "referenceKey": this.referenceKey,
      "amount": this.txnamount,
      "remitterMobileNumber": this.fs['mobile'].value,
      "beneficiaryId": this.beneTxnDetails.id
    }
    this.instantpayPpiService.sendIPayTransactionOTP(payload).subscribe((response: any) => {
      this.submitted = false;
      if (response.statuscode == 'OTP') {
        this.referenceKey = response.data.referenceKey;
        this.toastr.success(response.status);
        this.isMakePayment = true;
        this.openOtpDialog();
      } else {
        this.toastr.error(response.status);
      }
    })
  }
}
