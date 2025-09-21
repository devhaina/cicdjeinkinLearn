import { Call } from '@angular/compiler';
import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ServiceModel, serviceProp } from 'src/app/core/models/servicemodel';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { DmtTransactionReceiptComponent } from 'src/app/shared/reports/dmt-transaction-receipt/dmt-transaction-receipt.component';
import { environment } from 'src/environments/environment';
import { TxnHistoryComponent } from '../dmt-txn-history/txn-history.component';
import { BioMatricCaptureService } from 'src/app/core/services/biomatric-capture.service';
@Component({
  selector: 'app-pay-sprint-dmt',
  templateUrl: './pay-sprint-dmt.component.html',
  styleUrls: ['./pay-sprint-dmt.component.css']
})
export class PaySprintDmtComponent {
  submitted: boolean = false;
  searchSenderForm: FormGroup;
  kycSenderForm: FormGroup;
  registerRemitterForm: FormGroup;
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
  counter: number;
  otpText: string = "Resend OTP";
  bankList: any;
  senderId: number = 0;
  beneficiaryList: any = [];
  beneTxnDetails: any;
  beneSelectedTxnMode: any;
  txnamount: any = '';
  txnOTP: any = '';
  senderMobile: any;
  senderName: any;
  txnFees: any;
  regexnumber = environment.regex.numberOnly;
  @ViewChild("content") modalContent: TemplateRef<any>;
  @ViewChild("content1") modalContent1: TemplateRef<any>;
  @ViewChild("template") modalContent2: TemplateRef<any>;
  isDisabled: boolean = false;
  amountInWords: any;
  accLength: any = 0;
  isVerifyAcc: boolean = false;
  verifyAmount = 4;
  verifyAccResponse: any;
  stateresp: any;
  senderNotRegistered:any = [];
  isConfirmSubmit: boolean = false;
  viewType=1;
  biometricDeviceList:any;
  biometricdata: any;
  isTransactionOTPSent=false;
  transactionStateResp='';

  constructor(private formBuilder: FormBuilder, private toastr: ToastrService,
    private commonService: CommonService, private transactionsService: TransactionsService,
    private auth: AuthenticationService,
    private modal: NgbModal,
    private biomatric: BioMatricCaptureService,
    private msg: MessageService,) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }

    this.biometricDeviceList = this.commonService.biometricDeviceList;
  }

  ngOnInit() {

    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');

    this.searchSenderForm = this.formBuilder.group({
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]]
    });

    //-------Build Kyc form--------
    this.kycSenderForm = this.formBuilder.group({
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      aadhaarNumber: ['', [Validators.required, Validators.maxLength(12)]],
      devicetype: ['', [Validators.required]]
    });

    this.registerRemitterForm = this.formBuilder.group({
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      otp: ['', [Validators.required]],
      stateResp: ['', [Validators.required]],
      ekycId: ['', [Validators.required]]
    });

    this.addSenderForm = this.formBuilder.group({
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      name: ['', [Validators.required, Validators.pattern(environment.regex.textOnly), Validators.minLength(3)]],
      otp: ['', [Validators.required, Validators.maxLength(6)]]
    });
    this.addBeneForm = this.formBuilder.group({
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      name: ['', [Validators.required, Validators.pattern(environment.regex.textOnly), Validators.minLength(3)]],
      bank: ['', [Validators.required]],
      bankacc: ['', [Validators.required, Validators.pattern(environment.regex.accountNumber)]],
      ifsc: ['', [Validators.required, Validators.pattern(environment.regex.ifsc), Validators.maxLength(11)]]
    });
    this.columnDefs = [
      {
        headerName: "Action", field: "bene_id", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'DMT_Paysprint'
        }
      },
      { headerName: "Bene Name", field: "name" },
      { headerName: "Account No.", field: "accno" },
      { headerName: "Bank Name", field: "bankname" },
      { headerName: "IFSC", field: "ifsc" },
      {
        headerName: "A/c Verify", field: "verifiedStatus", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'DMTAccVerify'
        }
      }, {
        headerName: "Delete", field: "bene_id", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'Delete_Paysprint'
        }
      }
    ];
    this.getBeneBank();
  }

  get f() {
    return this.searchSenderForm.controls;
  }
  get kycf() {
    return this.kycSenderForm.controls;
  }
  get regRemif() {
    return this.registerRemitterForm.controls;
  }
  get fs() {
    return this.addSenderForm.controls;
  }
  get fb() {
    return this.addBeneForm.controls;
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }
  getBeneBank() {
    this.masterData.listfor = 13;
    this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
      if (result) {
        this.bankList = result;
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
    this.transactionsService.GetRemitterDetails(this.f['mobile'].value).subscribe((response: any) => {
      this.fs['mobile'].setValue(this.f['mobile'].value);
      this.fb['mobile'].setValue(this.f['mobile'].value);
      this.fb['mobile'].disable();

      //---------Please do remitter e-kyc.------------
      if (response && response.status == true && response.response_code === 1) {
        this.toastr.success(response.message);
        this.senderDetail = [];
        this.senderNotRegistered = [];
        this.senderDetail.push(response);
        this.isAddSender = false;
        this.senderMobile = this.senderDetail[0].data.mobile;
        this.beneList();
      } else if (response && response.status == true && response.response_code === 2) {
        this.viewType = response.response_code;
        this.toastr.warning(response.message);
        this.kycf['mobile'].setValue(response.data.mobile);
        this.kycf['mobile'].disable();
      } else if (response && response.status == true && response.response_code === 3) {
        this.viewType = response.response_code;
        this.toastr.warning(response.message);

        this.regRemif['mobile'].setValue(response.data.mobile);
        this.regRemif['stateResp'].setValue(response.data.stateresp);
        this.regRemif['ekycId'].setValue(response.data.ekyc_id);

      } else {
        this.toastr.error(response.message);
      }
    })
    this.submitted = false;
  }
  back() {
    this.viewType=1;
    this.isAddSender = false;
    this.senderDetail = [];
    this.addSenderForm.reset();
  }
  getOTP() {
    this.transactionsService.GetRemitterDetails(this.f['mobile'].value).subscribe((res: any) => {
      if (res && res.status == false) {
        this.stateresp = res.stateresp;
        this.senderMobile = this.f['mobile'].value;
        //this.toastr.success(res.message);
        this.toastr.success("OTP resend successfully");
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
      "address": this.senderNotRegistered[0].address,
      "pincode": this.senderNotRegistered[0].pincode,
      "dob": this.senderNotRegistered[0].dob,
      "gst_state": this.senderNotRegistered[0].gst_state,
      "remitterName": this.fs['name'].value,
      "stateResp": this.stateresp,
      "otp": this.fs['otp'].value || '222111'
    }
    this.transactionsService.addRemitter(payload).subscribe((response: any) => {
      if (response && response.response_code == 1) {
        this.toastr.success(response.message);
        this.searchSender();
      }else{
        this.toastr.warning(response.message);
      }
    })
    this.submitted = false;
  }

  beneList() {
    this.transactionsService.getBeneList(this.senderMobile).subscribe((response: any) => {
      if (response && response.data.length > 0) {
        this.beneficiaryList = response.data;
      }
    })
  }

  addBene() {
    this.submitted = true;
    if (this.addBeneForm.invalid) {
      return false;
    }
    const payload = {
      "mobile": this.fb['mobile'].value,
      "beneName": this.fb['name'].value,
      "bankId": this.fb['bank'].value,
      "accNo": this.fb['bankacc'].value,
      "ifsc": this.fb['ifsc'].value.toUpperCase(),
      "verified": "0"
    }
    this.transactionsService.BeneReg(payload).subscribe((response: any) => {
      if (response && response.response_code == 1) {
        this.toastr.success(response.message);
        this.addBeneForm.reset();
        this.close();
        this.beneList();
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
        callback: this.CallBackMethod,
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
confirmSubmit(){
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
  CallBackMethod(modelRef: NgbModalRef, Caller: PaySprintDmtComponent) {
    Caller.isVerifyAcc = Caller.isConfirmSubmit == true ? false : true;
    Caller.submit();
  }

  OpenModel() {
    this.txnamount = '';
    this.modal.open(this.modalContent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });

  }
  calculateTxnfees() {
    var pattern = new RegExp(this.regexnumber);
    if(!pattern.test(this.txnamount)){
      this.toastr.warning("Invalid Amount");
      return false;
    }
    if (this.txnamount < 100 || this.txnamount > 25000) {
      this.toastr.warning("Transaction amount should be in range from 100 to 25,000");
      this.txnFees = '';
      this.txnamount = '';
      this.amountInWords = '';
      return false;
    }
    this.commonService.calculateTxnFees(this.txnamount).subscribe(res => {
      if (res[0]) {
        this.txnFees = 0;
        res.forEach((e: any) => {
          this.txnFees = this.txnFees + (e.fee);
        });
      }
    })
  }
  close() {
    this.addBeneForm.reset();
    this.accLength = 0;
    this.beneList();
    this.modal.dismissAll();
  }

  submit() {
    this.submitted = true;
    if (this.txnamount == '' && this.isVerifyAcc == false) {
      return false;
    }
    if (this.txnamount > this.senderDetail[0].data.remitterlimit) {
      this.toastr.warning("Sender Limit is insufficient.");
      return false;
    }

    if (this.isTransactionOTPSent && !this.txnOTP) {
      return false;
    }

    if (this.isTransactionOTPSent && !this.transactionStateResp) {
      return false;
    }

    var ServiceProp = new serviceProp();
    var model = new ServiceModel();
    ServiceProp.serviceId = environment.ServiceIds.dmt1ServiceId;
    ServiceProp.agencyId = 0;
    ServiceProp.transType = 'D';
    ServiceProp.transDesc = '';
    ServiceProp.transAmt = this.isVerifyAcc == true ? this.verifyAmount : this.txnamount;
    ServiceProp.transfees = this.txnFees;
    ServiceProp.status = 'P';
    ServiceProp.udf1 = this.senderDetail[0]?.data.mobile;
    ServiceProp.udf2 = this.beneTxnDetails?.accno;
    ServiceProp.udf3 = (this.isVerifyAcc == true ? 'IMPS' : this.beneSelectedTxnMode) + '/' + this.beneTxnDetails?.bankname + '/' + this.beneTxnDetails?.ifsc;
    ServiceProp.udf4 = this.senderDetail[0]?.data.fname + ' ' + this.senderDetail[0]?.data.lname;
    ServiceProp.udf5 = this.beneTxnDetails?.name;
    ServiceProp.udf6 = this.beneTxnDetails?.bene_id;
    ServiceProp.udf7 = this.beneTxnDetails?.bankid + '/' + this.senderDetail[0]?.pincode + '/' + this.senderDetail[0]?.gst_state + '/' +
      this.senderDetail[0]?.dob + '/' + this.senderDetail[0]?.address;
    ServiceProp.udf8 = this.isVerifyAcc == true ? 'V' : 'T';
    ServiceProp.transVia = 'W';

    ServiceProp.stateResp=this.transactionStateResp;
    ServiceProp.OTP=this.txnOTP;

    const payload = model.getTransactionpayload(ServiceProp);
    this.isDisabled = true;
    this.transactionsService.newTransaction(payload).subscribe({
      next: (response: any) => {

        //------Handle OTP sent response-------
        if (response[0].StatusName === 'OTP') {
          if (response[0].StateResp) {
            this.isTransactionOTPSent=true;
            this.transactionStateResp=response[0].StateResp;
            this.toastr.warning(response[0].ResMessage);
          } else {
            this.toastr.error(response[0].ResMessage);
          }
          return;
        }


        this.submitted = false;
        this.isTransactionOTPSent=false;
        this.searchSender();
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
    modalInstance.headerText = 'DMT';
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

  BeneDelete(modelRef: NgbModalRef, Caller: PaySprintDmtComponent) {
    const payload = {
      "mobile": Caller.senderMobile,
      "beneId": Caller.beneTxnDetails.bene_id
    }
    Caller.transactionsService.BeneDelete(payload).subscribe((res: any) => {
      if (res && res.response_code == 1) {
        Caller.toastr.success(res.message);
        Caller.searchSender();
      }
    })
  }

  openTxnHistoryModel(){
    const modalRef = this.modal.open(TxnHistoryComponent, { backdrop: 'static', size: 'xl', keyboard: false, centered: true });
    const modalInstance: TxnHistoryComponent = modalRef.componentInstance;
    modalInstance.serviceId = environment.ServiceIds.dmt1ServiceId;
    modalInstance.headerText = 'DMT';
  }

  ScanAndSubmit() {
    this.submitted = true;
    if (this.kycSenderForm.invalid) {
      return false;
    }
    if (this.commonService.repetativeMobileCheck(this.kycf['mobile'].value)) {
      this.toastr.warning('Invalid Customer Mobile.');
      return false;
    }

    if (this.kycf['devicetype'].value == 'Morpho') {
      this.biomatric.CaptureMor(this.callback, this, 0, '18f4CEiXeXcfGXvgWA/blxD+w2pw7hfQPY45JMytkPw=');
    }
    if (this.kycf['devicetype'].value == 'Mantra') {
      this.biometricdata = this.biomatric.discoverAvdm(0, '18f4CEiXeXcfGXvgWA/blxD+w2pw7hfQPY45JMytkPw=');
      if (this.biometricdata && this.biometricdata['statusCode'] == '0') {
        this.doSenderKyc();
      } else {
        this.toastr.warning('Unable to capture biomatric data. Please try again.');
      }
    } 
  }
 
  doSenderKyc() {
    let payload = {
      mobile: this.kycf['mobile'].value,
      latitude:'',
      longitude:'',
      aadhaarNumber: this.kycf['aadhaarNumber'].value,
      data:this.biometricdata.result,
      accessMode:'WEB'
    };

    this.transactionsService.queryRemitterEKYC(payload).subscribe((response: any) => {
      

      //---------Please register remitter e-kyc.------------
      if (response && response.status == true && response.response_code === 1) {
        this.viewType = response.response_code;
        this.toastr.warning(response.message);

        this.regRemif['mobile'].setValue(response.data.mobile);
        this.regRemif['stateResp'].setValue(response.data.stateresp);
        this.regRemif['ekycId'].setValue(response.data.ekyc_id);
      } else{
        this.toastr.error(response.message);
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

  registerRemitter() {
    this.submitted = true;
    if (this.registerRemitterForm.invalid) {
      return false;
    }
    let payload = {
      mobile: this.regRemif['mobile'].value,
      otp: this.regRemif['otp'].value,
      stateResp: this.regRemif['stateResp'].value,
      ekycId: this.regRemif['ekycId'].value,
    };

    this.transactionsService.registerRemitter(payload).subscribe((response: any) => {
      
      if (response && response.status == true) {
        this.toastr.success(response.message);
        this.senderDetail = [];
        this.senderNotRegistered = [];
        this.senderDetail.push(response);
        this.isAddSender = false;
        this.senderMobile = this.senderDetail[0].data.mobile;
        this.beneList();
      } else{
        this.toastr.error(response.message);
      }
    })
    this.submitted = false;
  }

}

