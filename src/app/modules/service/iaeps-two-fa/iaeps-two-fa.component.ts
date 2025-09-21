import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AdharvalidatorService } from 'src/app/core/services/adharvalidator.service';
import { BioMatricCaptureService } from 'src/app/core/services/biomatric-capture.service';
import { CommonService } from 'src/app/core/services/common.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-iaeps-two-fa',
  templateUrl: './iaeps-two-fa.component.html',
  styleUrls: ['./iaeps-two-fa.component.css']
})

export class IaepsTwoFaComponent {
  formGroup!: FormGroup;
  formotp: FormGroup;
  validAadhar: any;
  submitted: boolean = false;
  currentUser: any;
  aadhar: any;
  pan: any;
  mobile: any;
  isSendOtp = false;
  isGetOtp = false;
  is2FA = false;
  submittedsave: boolean = false;
  counter: number;
  otpText: string = 'Resend OTP';
  biometricDeviceList: any;
  latitude: any;
  longitude: any;
  isDisabled: any = false;
  enableSubmit: any = false;
  wadh:any = 'E0jzJ/P8UopUHAieZn8CKqS4WPMi5ZSYXgfnlfkWjrc=';
  sendOTPRes: any;
  validateOTPRes: any;
  resendOTPRes: any;
  ekycRegRes: any;
  biometricdata: any;

  constructor(private formBuilder: FormBuilder,
    private adharsrvc: AdharvalidatorService,
    private commonService: CommonService,
    private toastr: ToastrService,
    private transactionSrvc: TransactionsService,
    private biomatric: BioMatricCaptureService,
    private activeModalNGB: NgbActiveModal) {
    this.biometricDeviceList = this.commonService.biometricDeviceList;
  }

  ngOnInit() { 
    
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      aadhar: ['', [Validators.required, Validators.maxLength(12)]],
      devicetype: ['Mantra', [Validators.required]]
    });
    this.formotp = this.formBuilder.group({
      otp: ['', [Validators.required, Validators.maxLength(6)]],
      devicetype: ['Mantra', [Validators.required]]
    });
    this.f['aadhar'].setValue(this.aadharFormate(this.aadhar));
    this.f['aadhar'].disable();
  }

  get f() {
    return this.formGroup.controls;
  }

  get fs() {
    return this.formotp.controls;
  }

  verifyAdhar(event: any) {
    var result = this.adharsrvc.verify(event.target);
    this.validAadhar = result;
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  close() {
    this.activeModalNGB.close();
  }

  aadharFormate(aadhar: any) {
    return this.commonService.aadhaarFormate(aadhar);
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

  generateOTP() {
    const payload = {
      "superMerchantId": 0,
      "merchantLoginId": this.currentUser.userCode.toUpperCase(),
      "transactionType": "EKY",
      "mobileNumber": this.currentUser.mobile,
      "aadharNumber": this.aadhar,
      "panNumber": this.pan,
      "matmSerialNumber": "",
      "latitude": this.latitude,
      "longitude": this.longitude
    }
    this.transactionSrvc.FGPEKYCSendOTP(payload).subscribe((response: any) => {
      this.sendOTPRes = response;  
      this.startCountdown(30);
      if (this.sendOTPRes && this.sendOTPRes.status == true) {
        this.isGetOtp = true;
        this.toastr.success('OTP Sent successfully.');
      } else {
        this.toastr.warning(this.sendOTPRes.message);
        return false;
      }
    })
  }

  resendOTP() {
    this.isGetOtp = true;
    const payload = {
      "superMerchantId": 0,
      "merchantLoginId": this.currentUser.userCode.toUpperCase(),
      "primaryKeyId": this.sendOTPRes.data.primaryKeyId,
      "encodeFPTxnId": this.sendOTPRes.data.encodeFPTxnId
    }
    this.transactionSrvc.FGPEKYCReSendOTP(payload).subscribe((response: any) => {
      this.resendOTPRes = response;
      if (this.resendOTPRes && this.resendOTPRes.status == true) {
        this.isGetOtp = true;
        this.toastr.success('OTP Sent successfully.');
      } else {
        this.toastr.warning(this.resendOTPRes.message);
      }
    })
  }

  validateOtp() {
    this.submittedsave = true;
    if (this.fs['otp'].value == '') {
      return false;
    }
    const payload = {
      "superMerchantId": 0,
      "merchantLoginId": this.currentUser.userCode.toUpperCase(),
      "otp": this.fs['otp'].value,
      "primaryKeyId": this.sendOTPRes.data.primaryKeyId,
      "encodeFPTxnId": this.sendOTPRes.data.encodeFPTxnId
    }
    this.transactionSrvc.FGPEKYCValidateOTP(payload).subscribe((response: any) => {
      this.validateOTPRes = response;
      this.submittedsave = false;
      if (this.validateOTPRes && this.validateOTPRes.status == true) {
        //open ekyc form
        this.enableSubmit = true;
      } else {
        this.toastr.warning(this.validateOTPRes.message);
      }
    })
  }

  ScanAndSubmit() {
    this.submittedsave = true;
    if(this.is2FA == true){
      if (this.f['devicetype'].value == '') {
        return false;
      }
    }else{
      if (this.fs['devicetype'].value == '') {
        return false;
      }
    }

    // if (this.f['amount'].value != '' &&
    //   (this.f['amount'].value < 100 || this.f['amount'].value > 10000)) {
    //   return false;
    // }
    // if (this.f['tnc'].value == false) {
    //   this.toastr.warning('Please accept terms & conditions.');
    //   return false;
    // }
    // if(this.commonService.repetativeMobileCheck(this.f['mobile'].value)){
    //   this.toastr.warning('Invalid Customer Mobile.');
    //   return false;
    // }
    if(this.is2FA == true){
      if (this.f['devicetype'].value == 'Morpho') {
        this.biomatric.CaptureMor(this.callback, this, 0, '');
      }
      if (this.f['devicetype'].value == 'Mantra') {
        this.biometricdata = this.biomatric.discoverAvdm(0, '');
        if (this.biometricdata && this.biometricdata['statusCode'] == '0') {
            this.dailyTwoFA();
        } else {
          this.toastr.warning('Unable to capture biomatric data. Please try again.');
        }
      }
    }else{
      if (this.fs['devicetype'].value == 'Morpho') {
        this.biomatric.CaptureMor(this.callback, this, 0, '');
      }
      if (this.fs['devicetype'].value == 'Mantra') {
        this.biometricdata = this.biomatric.discoverAvdm(0, this.wadh);
        if (this.biometricdata && this.biometricdata['statusCode'] == '0') {
            this.Submit();
        } else {
          this.toastr.warning('Unable to capture biomatric data. Please try again.');
        }
      }
    }
  }

  callback(response: any, caller: any) {
    caller.biometricdata = response;
    if (caller.biometricdata && caller.biometricdata['statusCode'] == '0') {
      caller.submit();
    } else {
      caller.toastr.warning('Unable to capture biomatric data. Please try again.');
    }
  }

  Submit() {
    this.submittedsave = false;
    const payload = {
      "partnerId": this.currentUser.userId,
      "adhaarNumber": this.aadhar,
      "superMerchantId": 0,
      "merchantLoginId": this.currentUser.userCode,
      "primaryKeyId": this.validateOTPRes.data.primaryKeyId,
      "encodeFPTxnId": this.validateOTPRes.data.encodeFPTxnId,
      "requestRemarks": "test",
      "biometricData": this.biometricdata.result,
      "cardnumberORUID": "",
      "captureResponse": ""
    }
    this.transactionSrvc.FGPEKYCRegister(payload).subscribe((response: any) => {
      this.submittedsave = false;
      this.toastr.warning(response.message);
    })
  }

  dailyTwoFA(){
    const payload = {
      "logId": 0,
      "partnerId": this.currentUser.userId,
      "agencyId": environment.ServiceIds.aeps1AgencyId,
      "aadhaar": this.aadhar,
      "status": "",
      "responseCode": "",
     "latitude": this.latitude || 20.841080,
      "longitude": this.longitude || 75.885803,
      "mobileNumber": this.currentUser.mobile,
      "biometricData":  this.biometricdata.result,
      "req": "",
      "resp": "",
      "remarks": "daily 2fa",
      "tranVia": "W",
      "reqType": "A",
      "userCode": this.currentUser.userCode.toUpperCase(),
      "fromDate": "",
      "toDate": "",
      "userBy": this.currentUser.userCode.toUpperCase()
    }
    this.transactionSrvc.FGPDaily2FA(payload).subscribe((response: any) => {
      this.submittedsave = false;
      if(response.status == 'F'){
        this.toastr.warning(response.remarks);
      }else{
        this.toastr.success(response.remarks);
        this.close()
      }
    })
  }
}