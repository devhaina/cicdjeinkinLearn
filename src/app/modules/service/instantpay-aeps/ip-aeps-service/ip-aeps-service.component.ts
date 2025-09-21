import { Component, Input } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { serviceProp, ServiceModel } from 'src/app/core/models/servicemodel';
import { AdharvalidatorService } from 'src/app/core/services/adharvalidator.service';
import { BioMatricCaptureService } from 'src/app/core/services/biomatric-capture.service';
import { CommonService } from 'src/app/core/services/common.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { AdvisoryComponent } from 'src/app/shared/components/advisory/advisory.component';
import { TncComponent } from 'src/app/shared/components/tnc/tnc.component';
import { AepsTransactionReceiptComponent } from 'src/app/shared/reports/aeps-transaction-receipt/aeps-transaction-receipt.component';
import { environment } from 'src/environments/environment';
import { AepsTwoFaComponent } from '../../aeps-two-fa/aeps-two-fa.component';
import { AepsComponent } from '../../aeps/aeps.component';
import { IpaepsTwoFaComponent } from '../ipaeps-two-fa/ipaeps-two-fa.component';
import { AepsInstantPayService } from 'src/app/core/services/aeps-instant-pay.service';
import { IpAepsTransactionReceiptComponent } from 'src/app/shared/reports/ip-aeps-transaction-receipt/ip-aeps-transaction-receipt.component';

@Component({
  selector: 'ip-aeps-service',
  templateUrl: './ip-aeps-service.component.html',
  styleUrls: ['./ip-aeps-service.component.css'],
})
export class IpAepsServiceComponent {
  @Input() public merchantDetails: any;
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
  enableSubmit: boolean = true;
  merchantStatus: any;
  latitude = '8.8973';
  longitude = '68.0880';

  constructor(
    private formBuilder: FormBuilder,
    private adharsrvc: AdharvalidatorService,
    private commonService: CommonService,
    private toastr: ToastrService,
    private transactionSrvc: TransactionsService,
    private aepsInstantPayService: AepsInstantPayService,
    public activeModal: NgbModal,
    private biomatric: BioMatricCaptureService,
    private router: Router
  ) {
    this.biometricDeviceList = this.commonService.biometricDeviceList;
  }
  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');

    this.formGroup = this.formBuilder.group({
      service: ['', [Validators.required]],
      mobile: [
        '',
        [
          Validators.required,
          Validators.pattern(environment.regex.phone),
          Validators.maxLength(10),
        ],
      ],
      name: ['', [Validators.pattern(environment.regex.textOnly)]],
      bank: ['', [Validators.required]],
      aadhar: ['', [Validators.required, Validators.maxLength(12)]],
      devicetype: ['Mantra', [Validators.required]],
      amount: ['', [Validators.pattern(environment.regex.numberOnly)]],
      tnc: [true, [Validators.required]],
    });
    this.getAEPSBank();
    this.f['service'].setValue('BE');
    this.checkMerchantStatus();
  }

  getOnboardUser(): void {
    const mobile = this.currentUser.mobile; //this.f['mobile'].value
    this.aepsInstantPayService.GetOnboardUserDetails(mobile).subscribe({
      next: (result: any) => {
        console.log(' ss Onboard User Details:', result);
        this.merchantDetails = result;
      },
      error: (error) => {
        debugger;
        this.merchantDetails = null;
        console.error('Failed to fetch onboard user details:', error);
      },
    });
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

  getAEPSBank() {
    this.masterData.listfor = 10;
    this.aepsInstantPayService
      .AEPSBankList(this.merchantDetails?.outletId)
      .subscribe((result: any) => {
        if (result) {
          this.bankList = result?.data;
        }
      });
  }

  ScanAndSubmit() {
    debugger;
    this.submitted = true;
    if (this.formGroup.invalid || this.validAadhar == 'InValid') {
      return false;
    }
    if (
      this.f['amount'].value != '' &&
      (this.f['amount'].value < 100 || this.f['amount'].value > 10000)
    ) {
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
        if (
          this.f['service'].value == 'BE' ||
          this.f['service'].value == 'MS'
        ) {
          this.balanceEnquiryAndMiniStatement();
        } else {
          this.submit();
        }
      } else {
        this.toastr.warning(
          'Unable to capture biomatric data. Please try again.'
        );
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
    const refNumber = this.generateTransactionId();
    // let bankName = this.bankList.filter(
    //   (x: any) => x.iin == this.f['bank'].value
    // )[0].name;

    const payload = {
      mobile: this.f['mobile'].value,
      aadhaar: this.f['aadhar'].value,
      bankiin: this.f['bank'].value,
      amount: this.f['amount'].value,
      latitude: this.latitude,
      longitude: this.longitude,
      externalRef: refNumber,
      captureType: 'FINGER',
      biometricXMLData: this.biometricdata.result,
      partnerId: this.currentUser.userId,
    };

    console.log('Submmit : ', payload);
    this.aepsInstantPayService
      .AEPSCashWithdrawal(payload, this.merchantDetails?.outletId)
      .subscribe({
        next: (result: any) => {
          console.log('Cash Withdrawal Result:', result);
          if (result.statuscode === 'TXN') {
            this.toastr.success('Cash Withdrawal Successful');
            this.openReceipt(result);
          } else {
            this.toastr.warning(result.status || 'Transaction Failed');
          }
        },
        error: (error) => {
          this.toastr.error('Error in Cash Withdrawal');
          console.error('Error in Cash Withdrawal:', error);
        },
      });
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
    debugger;
    const modalRef = this.activeModal.open(IpAepsTransactionReceiptComponent, {
      backdrop: 'static',
      size: 'lg',
      keyboard: false,
      centered: true,
    });
    const modalInstance: IpAepsTransactionReceiptComponent =
      modalRef.componentInstance;
    console.log(data);
   
    modalInstance.TxnDetails = data;
    modalInstance.serviceName =
      this.f['service'].value == 'BE'
        ? 'Balance Enquiry'
        : this.f['service'].value == 'MS'
        ? 'Mini Statement'
        : 'Cash Withdrawal';
    modalInstance.serviceType = this.f['service'].value;
    modalInstance.headerText = 'IP AEPS';
    // modalInstance.bankName = this.bankList.filter(
    //   (x: any) => x.iin == this.f['bank'].value
    // )[0].name;
    if (this.f['service'].value == 'MS') {
      modalInstance.miniStmtList = JSON.parse(data?.data?.miniStatement);
    }
  }
  callback(response: any, caller: IpAepsServiceComponent) {
    caller.biometricdata = response;
    if (caller.biometricdata && caller.biometricdata['statusCode'] == '0') {
      if (this.f['service'].value == 'BE' || this.f['service'].value == 'MS') {
        this.balanceEnquiryAndMiniStatement();
      } else {
        this.submit();
      }
    } else {
      caller.toastr.warning(
        'Unable to capture biomatric data. Please try again.'
      );
    }
  }
  onServiceClick(btnType: any) {
    this.btnStyleMS = '';
    this.btnStyleBE = '';
    this.btnStyleCW = '';
    if (btnType == 'BE') {
      this.btnStyleBE = 'btn1';
    } else if (btnType == 'MS') {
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
    this.activeModal.open(TncComponent, {
      backdrop: 'static',
      size: 'lg',
      keyboard: false,
      centered: true,
    });
  }
  openAdvisoryPopup() {
    this.activeModal.open(AdvisoryComponent, {
      backdrop: 'static',
      size: 'lg',
      keyboard: false,
      centered: true,
    });
  }

  checkMerchantStatus() {
    const payload = {
      type: 'CashDeposit',
    };
    debugger;
    this.aepsInstantPayService
      .checkOutletLoginStatus(payload, this.merchantDetails?.outletId)
      .subscribe((res: any) => {
        this.merchantStatus = res;
        debugger;
        if (res?.statuscode == 'TXN' && res?.actcode === 'LOGINREQUIRED') {
          const modalRef = this.activeModal.open(IpaepsTwoFaComponent, {
            backdrop: 'static',
            size: 'lg',
            keyboard: false,
            centered: true,
          });
          const modalInstance: IpaepsTwoFaComponent =
            modalRef.componentInstance;
          modalInstance.aadhar = this.currentUser.aadharNo; //res[0].aadharNo;
          modalInstance.outletId = this.merchantDetails?.outletId;
          modalInstance.is2FA = true;
          modalInstance.latitude = this.latitude;
          modalInstance.longitude = this.longitude;
        } else if (res?.statuscode == 'TXN' && res?.actcode === 'LOGGEDIN') {
          // const modalRef = this.activeModal.open(IpaepsTwoFaComponent, {
          //   backdrop: 'static',
          //   size: 'lg',
          //   keyboard: false,
          //   centered: true,
          // });
          // const modalInstance: IpaepsTwoFaComponent =
          //   modalRef.componentInstance;
          // modalInstance.aadhar = this.currentUser.aadharNo;
          // modalInstance.outletId = this.merchantDetails?.outletId;
          // modalInstance.isSendOtp = true;
          // modalInstance.pan = this.currentUser.mobile;
          // modalInstance.latitude = this.latitude;
          // modalInstance.longitude = this.longitude;
        }
      });
  }
  generateTransactionId(): string {
    const timestamp = Date.now(); // milliseconds
    const random = Math.random().toString(36).substring(2, 10).toUpperCase();
    return `TXN${timestamp}${random}`;
  }
  balanceEnquiryAndMiniStatement() {
    debugger;
    const dd = this.merchantStatus;
    const payload = {
      bankiin: this.f['bank'].value,
      latitude: '8.8973',
      longitude: '68.0880',
      mobile: this.f['mobile'].value,
      externalRef: this.generateTransactionId(),
      captureType: 'FINGER',
      biometricXMLData: this.biometricdata.result,
      aadhaar: this.f['aadhar'].value,
    };

    console.log('Submmit : ', payload);
    this.aepsInstantPayService
      .BalanceInquiryMiniStatement(
        payload,
        this.merchantDetails?.outletId,
        this.f['service'].value
      )
      .subscribe({
        next: (result: any) => {
          console.log('Balance Enquiry or Mini Statement Result:', result);
          if (result.statuscode === 'TXN') {
            if (this.f['service'].value === 'BE') {
              this.toastr.success('Balance Enquiry Successful');
              this.openReceipt(result);
            } else if (this.f['service'].value === 'MS') {
              this.toastr.success('Mini Statement Successful');
              this.openReceipt(result);
            }
          } else {
            this.toastr.warning(result.status || 'Transaction Failed');
          }
        },
        error: (error) => {
          this.toastr.error('Error in Balance Enquiry or Mini Statement');
          console.error('Error in Balance Enquiry or Mini Statement:', error);
        },
      });

    // this.transactionSrvc.FGPEKYCRegister(payload ,this.merchantDetails?.outletId).subscribe((response: any) => {
    //   this.toastr.warning(response.message);
    // });

    // this.transactionSrvc.FGPBEMSEnquiry(payload).subscribe((res: any) => {
    //   if (res) {
    //     if (res.status == 'F') {
    //       this.toastr.warning(res.remarks);
    //     } else {
    //       this.openReceipt(res);
    //     }
    //   }
    // });
  }
  clearForm() {
    this.f['aadhar'].setValue('');
    this.f['mobile'].setValue('');
    //this.f['bank'].setValue('');
    this.f['name'].setValue('');
    this.f['amount'].setValue('');
  }
}
