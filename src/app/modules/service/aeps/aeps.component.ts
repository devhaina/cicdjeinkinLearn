import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Callbacks } from 'jquery';
import { ToastrService } from 'ngx-toastr';
import { ServiceModel, serviceProp } from 'src/app/core/models/servicemodel';
import { AdharvalidatorService } from 'src/app/core/services/adharvalidator.service';
import { BioMatricCaptureService } from 'src/app/core/services/biomatric-capture.service';
import { CommonService } from 'src/app/core/services/common.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { AdvisoryComponent } from 'src/app/shared/components/advisory/advisory.component';
import { TncComponent } from 'src/app/shared/components/tnc/tnc.component';
import { AepsTransactionReceiptComponent } from 'src/app/shared/reports/aeps-transaction-receipt/aeps-transaction-receipt.component';
import { environment } from 'src/environments/environment';
import { AepsTwoFaComponent } from '../aeps-two-fa/aeps-two-fa.component';
import { Router } from '@angular/router';

@Component({
  selector: 'app-aeps',
  templateUrl: './aeps.component.html',
  styleUrls: ['./aeps.component.css']
})
export class AepsComponent {
  formGroup!: FormGroup;
  validAadhar: any;
  masterData = { id: 0, status: 'A', listfor: 0 };
  bankList: any;
  isCashW = false;
  submitted: boolean = false;
  currentUser: any;
  isDisabled: boolean = false;
  inValidAmount: boolean = false;
  biometricdata: any;
  btnStyleBE: string = 'btn1';
  btnStyleMS: string = '';
  btnStyleCW: string = '';
  fastCash: any;
  biometricDeviceList: any;
  enableSubmit: boolean = false;
  merchantStatus: any;
  constructor(private formBuilder: FormBuilder,
    private adharsrvc: AdharvalidatorService,
    private commonService: CommonService,
    private toastr: ToastrService,
    private transactionSrvc: TransactionsService,
    public activeModal: NgbModal,
    private biomatric: BioMatricCaptureService,
    private router: Router) {
    this.biometricDeviceList = this.commonService.biometricDeviceList;
  }
  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      service: ['', [Validators.required]],
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      name: ['', [Validators.pattern(environment.regex.textOnly)]],
      bank: ['', [Validators.required]],
      aadhar: ['', [Validators.required, Validators.maxLength(12)]],
      devicetype: ['Mantra', [Validators.required]],
      amount: ['', [Validators.pattern(environment.regex.numberOnly)]],
      tnc: [true, [Validators.required]]
    });
    this.getMasterBank();
    this.f['service'].setValue('BE');
    this.checkMerchantStatus();
    // this.ListTwoFactorAuth();
  }


  get f() {
    return this.formGroup.controls;
  }
  verifyAdhar(event: any) {
    var result = this.adharsrvc.verify(event.target);
    this.validAadhar = result;
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  textOnly(event: any): boolean {
    return this.commonService.textOnly(event);
  }

  getMasterBank() {
    this.masterData.listfor = 10;
    this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
      if (result) {
        this.bankList = result;
      }
    })
  }

  ScanAndSubmit() {
    this.submitted = true;
    if (this.formGroup.invalid || this.validAadhar == 'InValid') {
      return false;
    }
    if (this.f['amount'].value != '' &&
      (this.f['amount'].value < 100 || this.f['amount'].value > 10000)) {
      return false;
    }
    if (this.f['tnc'].value == false) {
      this.toastr.warning('Please accept terms & conditions.');
      return false;
    }
    if (this.commonService.repetativeMobileCheck(this.f['mobile'].value)) {
      this.toastr.warning('Invalid Customer Mobile.');
      return false;
    }
    if (this.f['devicetype'].value == 'Morpho') {
      this.biomatric.CaptureMor(this.callback, this, 0, '');
    }
    if (this.f['devicetype'].value == 'Mantra') {
      this.biometricdata = this.biomatric.discoverAvdm(0, '');
      if (this.biometricdata && this.biometricdata['statusCode'] == '0') {
        if (this.f['service'].value == "BE" || this.f['service'].value == "MS") {
          this.balanceEnquiryAndMiniStatement();
        } else {
          this.submit();
        }

      } else {
        this.toastr.warning('Unable to capture biomatric data. Please try again.');
      }
    }
  }
  checkAmount(event: any) {
    const value = event.target.value;
    if (value != '' && (value < 100 || value > 10000)) {
      this.inValidAmount = true;
    } else {
      this.inValidAmount = false;
    }
  }

  submit() {
    let bankName = this.bankList.filter((x: any) => x.bankiin == this.f['bank'].value)[0].bankName;
    var ServiceProp = new serviceProp();
    var model = new ServiceModel();
    ServiceProp.serviceId = environment.ServiceIds.aeps1ServiceId;
    ServiceProp.agencyId = 0;
    ServiceProp.transType = 'C';
    ServiceProp.transDesc = '';
    ServiceProp.transAmt = this.f['service'].value == 'CW' ? this.f['amount'].value : 0;
    ServiceProp.transfees = 0;
    ServiceProp.status = 'P';
    ServiceProp.udf1 = this.f['mobile'].value;
    ServiceProp.udf2 = this.f['aadhar'].value;
    ServiceProp.udf3 = bankName + '/' + this.f['bank'].value;
    ServiceProp.udf4 = '';
    ServiceProp.udf5 = this.f['name'].value;
    ServiceProp.udf6 = this.f['devicetype'].value;
    ServiceProp.udf7 = this.biometricdata.result;
    ServiceProp.udf8 = this.merchantStatus[0].latitude + '/' + this.merchantStatus[0].longitude;
    ServiceProp.transVia = 'W';
    // this.isDisabled = true;
    const payload = model.getTransactionpayload(ServiceProp);
    this.transactionSrvc.newTransaction(payload).subscribe({
      next: response => {
        this.clearForm();
        this.submitted = false;
        setTimeout(() => {
          this.isDisabled = false;
        }, 5000);
        this.openReceipt(response);
      }, error: error => {
        this.isDisabled = false;
      }
    })
  }

  changeService(value: any) {
    if (value == 'CW') {
      this.f['amount'].addValidators(Validators.required);
      this.isCashW = true;
    } else {
      this.f['amount'].setValue('');
      this.f['amount'].removeValidators(Validators.required);
      this.isCashW = false;
    }
    this.f['amount'].updateValueAndValidity();
  }
  openReceipt(data: any) {
    const modalRef = this.activeModal.open(AepsTransactionReceiptComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    const modalInstance: AepsTransactionReceiptComponent = modalRef.componentInstance;
    console.log(data);
    modalInstance.TxnDetails = (this.f['service'].value == 'BE' || this.f['service'].value == 'MS') ? data : data[0];
    modalInstance.serviceName = this.f['service'].value == 'BE' ? 'Balance Enquirey' :
      (this.f['service'].value == 'MS' ? 'Mini Statement' : 'Cash Withdrawal');
    modalInstance.serviceType = this.f['service'].value;
    modalInstance.headerText = 'AEPS 1';
    modalInstance.bankName = this.bankList.filter((x: any) => x.bankiin == this.f['bank'].value)[0].bankName;
    if (this.f['service'].value == 'MS') {
      modalInstance.miniStmtList = JSON.parse(data.miniStmt);
    }
  }
  callback(response: any, caller: AepsComponent) {
    caller.biometricdata = response;
    if (caller.biometricdata && caller.biometricdata['statusCode'] == '0') {
      if (this.f['service'].value == "BE" || this.f['service'].value == "MS") {
        this.balanceEnquiryAndMiniStatement();
      } else {
        this.submit();
      }
    } else {
      caller.toastr.warning('Unable to capture biomatric data. Please try again.');
    }
  }
  onServiceClick(btnType: any) {
    this.btnStyleMS = '';
    this.btnStyleBE = '';
    this.btnStyleCW = '';
    if (btnType == 'BE') {
      this.btnStyleBE = 'btn1';
    }
    else if (btnType == 'MS') {
      this.btnStyleMS = 'btn1';
    } else if (btnType == 'CW') {
      this.btnStyleCW = 'btn1';
    }
    this.f['service'].setValue(btnType);
    this.changeService(btnType);
  }
  onFastCashClick(amount: any) {
    this.f['amount'].setValue(amount);
    this.fastCash = amount;
  }
  openTnCPopup() {
    this.activeModal.open(TncComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
  }
  openAdvisoryPopup() {
    this.activeModal.open(AdvisoryComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
  }

  ListTwoFactorAuth() {
    const payload = {
      "partnerId": this.currentUser.userId,
      "agencyId": environment.ServiceIds.aeps1AgencyId,
      "reqType": "C",
      "userCode": this.currentUser.userCode.toUpperCase(),
      "fromDate": "",
      "toDate": "",
    }
    this.transactionSrvc.ListTwoFactorAuth(payload).subscribe((res: any) => {
      if (res.length == 0) {
        this.activeModal.open(AepsTwoFaComponent, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
      }
    })
  }


  checkMerchantStatus() {
    const payload = {
      "partnerId": this.currentUser.userId,
      "agencyId": environment.ServiceIds.aeps1AgencyId,
    }
    this.transactionSrvc.AEPSCheckMerchantStatus(payload).subscribe((res: any) => {
      this.merchantStatus = res;
      if (res && res[0].merchantStatus == 'Y' && res[0].ekycStatus == 'Y' && res[0].daily2FA == 'Y') {
        this.enableSubmit = true;
        return false;
      }
      else if (res && res[0].merchantStatus == 'N') {
        this.toastr.warning('Merchent Registration is incomplete, please contact with support team.');
        this.router.navigate(['/home']);
        return false;
      }
      else if (res && res[0].ekycStatus == 'N') {
        const modalRef = this.activeModal.open(AepsTwoFaComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
        const modalInstance: AepsTwoFaComponent = modalRef.componentInstance;
        modalInstance.aadhar = res[0].aadharNo;
        modalInstance.isSendOtp = true;
        modalInstance.pan = res[0].panNumber;
        modalInstance.latitude = res[0].latitude;
        modalInstance.longitude = res[0].longitude;
      }
      else if (res && res[0].daily2FA == 'N') {
        const modalRef = this.activeModal.open(AepsTwoFaComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
        const modalInstance: AepsTwoFaComponent = modalRef.componentInstance;
        modalInstance.aadhar = res[0].aadharNo;
        modalInstance.is2FA = true;
        modalInstance.latitude = res[0].latitude;
        modalInstance.longitude = res[0].longitude;
      }
    })
  }
  balanceEnquiryAndMiniStatement() {
    const payload = {
      "enquiryId": 0,
      "partnerId": this.currentUser.userId,
      "agencyId": environment.ServiceIds.aeps1AgencyId,
      "txnType": this.f['service'].value,
      "trackingNum": "",
      "mobile": this.f['mobile'].value,
      "aadharNumber": this.f['aadhar'].value,// this.merchantStatus[0].aadharNo,
      "latitude": this.merchantStatus[0].latitude,
      "longitude": this.merchantStatus[0].longitude,
      "rrNumber": "",
      "bankiin": this.f['bank'].value,
      "biometricData": this.biometricdata.result,
      "deviceType": this.f['devicetype'].value,
      "accBal": "",
      "status": "P",
      "statusName": "",
      "remarks": this.f['name'].value,
      "reqType": this.f['service'].value,
      "tranVia": "W",
      "responseCode": "",
      "miniStmt": "",
      "userBy": this.currentUser.userCode
    }

    this.transactionSrvc.FGPBEMSEnquiry(payload).subscribe((res: any) => {
      if (res) {
        if (res.status == 'F') {
          this.toastr.warning(res.remarks);
        } else {
          this.openReceipt(res);
        }
      }
    })
  }
  clearForm() {
    this.f['aadhar'].setValue('');
    this.f['mobile'].setValue('');
    //this.f['bank'].setValue('');
    this.f['name'].setValue('');
    this.f['amount'].setValue('');
  }
}

