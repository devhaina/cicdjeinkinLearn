import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { BioMatricCaptureService } from 'src/app/core/services/biomatric-capture.service';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { DomSanitizer } from '@angular/platform-browser';

@Component({
  selector: 'app-ekyc-verification',
  templateUrl: './ekyc-verification.component.html',
  styleUrls: ['./ekyc-verification.component.css']
})
export class EkycVerificationComponent {
  partnerDetails: any;
  EKYCDetails: any;
  OTP: any = '';
  submitted = false;
  otpResponse: any;
  isShow = false;
  PartnerEKYCResult: any;
  isEkycResult = false;
  imagePath: any;
  verificationStatus='';
  currentUser: any;
  activeModalNGB:any;
  isNotBackendUser: boolean=false;
  constructor(private commonService: CommonService,
    private toastr: ToastrService,
    private partnersrvc: PartnerService,
    private biomatric: BioMatricCaptureService,
    private _sanitizer: DomSanitizer) {
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.getRetailerDetails();
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }

  aadharFormate(aadhar: any) {
    return this.commonService.aadhaarFormate(aadhar);
  }

  mobileFormate(mobile: any) {
    return this.commonService.mobileFormate(mobile);
  }

  biomatricCapture() {
    this.biomatric.discoverAvdm(0, '');
  }

  GenerateOKYCOTP() {
    const payload = {
      "aadhaar_number": this.partnerDetails?.aadharNo
    }
    this.partnersrvc.GenerateOKYCOTP(payload).subscribe((result: any) => {
      if (result.status_code == '200') {
        this.isShow = true;
        this.otpResponse = result;
        this.toastr.success('OTP Sent Successfully.');
      }
    })
  }

  getOTP() {
    this.GenerateOKYCOTP();
  }

  getEKyCStatus() {

    const payload = {
      "autoId": 0,
      "partnerId": this.partnerDetails?.partnerId || this.currentUser.userId,
      "userCode": this.partnerDetails?.userCode || this.currentUser.userCode,
      "parentId": (this.currentUser.userType == 2 ? this.currentUser.userId : this.partnerDetails?.pUserId) || 0,
      "status": ""
    }
    this.partnersrvc.GetEKYCStatus(payload).subscribe((result: any) => {
      if (result.length > 0) {
        this.isEkycResult = true;
        this.isShow = false;
        this.PartnerEKYCResult = result[0];
        this.PartnerEKYCResult.gender = this.PartnerEKYCResult.gender == 'F' ? 'Female' : 'Male';
        this.imageToBase64(this.PartnerEKYCResult.photoPath);
        this.verificationStatus = 'Approved';
      }else{
        this.verificationStatus = 'Pending';
      }
    })
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  imageToBase64(fileUrl: any) {
    this.commonService.imageToBase64(fileUrl).subscribe((res: any) => {
      this.imagePath = this._sanitizer.bypassSecurityTrustResourceUrl('data:image/jpg;base64,'
        + res.base64);
    })
  }

  submit() {
    if (this.OTP == '') {
      this.submitted = true;
      return false;
    }
    const payload = {
      "otp": this.OTP,
      "client_id": this.otpResponse.data.client_id,
      "partnerId": this.partnerDetails.partnerId
    }
    this.partnersrvc.SubmitPartnerOKYCOTP(payload).subscribe((res: any) => {
      if (res != null) {
        this.isEkycResult = true;
        this.isShow = false;
        this.PartnerEKYCResult = res;
        this.PartnerEKYCResult.gender = this.PartnerEKYCResult.gender == 'F' ? 'Female' : 'Male';
        this.imageToBase64(this.PartnerEKYCResult.photoPath);
        this.verificationStatus = 'Approved';
      }else{
        this.verificationStatus = 'Pending';
      }
    })
  }

  getRetailerDetails() {
    if(this.partnerDetails == null || this.partnerDetails == undefined){
      this.partnersrvc.getPartnerDetail(this.currentUser.userCode).subscribe((result: any) => {
        if (result && result.length > 0) {
          this.partnerDetails = result[0];
          this.getEKyCStatus();
        }
      })
    }else{
      this.getEKyCStatus();
    }
  }
}
