import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AepsInstantPayService } from 'src/app/core/services/aeps-instant-pay.service';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { BioMatricCaptureService } from 'src/app/core/services/biomatric-capture.service';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-instantpay-aeps',
  templateUrl: './instantpay-aeps.component.html',
  styleUrls: ['./instantpay-aeps.component.css'],
})
export class InstantpayAepsComponent {
  submitted: boolean = false;
  onboardingForm: FormGroup;

  currentUser: any;

  otpText: string = 'Send OTP';

  @ViewChild('valOTP') valOTP: TemplateRef<any>;

  valOTPForm: FormGroup;

  kycSenderForm: FormGroup;
  biometricDeviceList: any;
  biometricdata: any;
  latitude: any = '8.8973';
  longitude: any = '68.0880';
  amountInWords: any;
  merchantDetails: any; 

  isOnboardingComplete: boolean = false;

  constructor(
    private formBuilder: FormBuilder,
    private toastr: ToastrService,
    private commonService: CommonService,
    private transactionsService: TransactionsService,
    private auth: AuthenticationService,
    private modal: NgbModal,
    private msg: MessageService,
    private biomatric: BioMatricCaptureService,
    private aepsInstantPayService: AepsInstantPayService
  ) {
    this.biometricDeviceList = this.commonService.biometricDeviceList;
  }

  ngOnInit() {
    this.getUserLocation();
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.getOnboardUser();
    this.onboardingForm = this.formBuilder.group({
      mobile: [
        '',
        [
          Validators.required,
          Validators.pattern(environment.regex.phone),
          Validators.maxLength(10),
        ],
      ],
      email: [
        '',
        [Validators.required, Validators.pattern(environment.regex.email)],
      ],
      pan: [
        '',

        [
          Validators.required,
          Validators.pattern(environment.regex.pan),
          Validators.maxLength(10),
        ],
      ],
      aadhaar: ['', [Validators.required, Validators.maxLength(12)]],
      bankAccountNo: [
        '',
        [
          Validators.required,
          Validators.pattern(environment.regex.accountNumber),
        ],
      ],
      bankIfsc: [
        '',
        [
          Validators.required,
          Validators.pattern(environment.regex.ifsc),
          Validators.maxLength(11),
        ],
      ],
      latitude: ['8.8973'],
      longitude: ['68.0880'],
      consent: ['Y'],
    });

    this.f['mobile'].setValue(this.currentUser.mobile);
    this.f['email'].setValue(this.currentUser.email);
    this.f['aadhaar'].setValue(this.currentUser.aadharNo);
    this.f['pan'].setValue(this.currentUser.pancard.toUpperCase());

    // this.onboardingForm.markAllAsTouched();
    this.valOTPForm = this.formBuilder.group({
      otp: ['', [Validators.required, Validators.maxLength(6)]],
      otpReferenceID: ['', [Validators.required]],
      hash: ['', [Validators.required]],
    });
  }

  get f() {
    return this.onboardingForm.controls;
  }

  get fso() {
    return this.valOTPForm.controls;
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  getOnboardUser(): void {
    const mobile = this.currentUser.mobile; //this.f['mobile'].value

    this.aepsInstantPayService.GetOnboardUserDetails(mobile).subscribe({
      next: (result: any) => {
        console.log('Onboard User Details:', result); 
        this.merchantDetails = result;
        // for development only, remove in production
        if (result?.onboardingStatus == 'Completed')
          this.isOnboardingComplete = true;
        else this.isOnboardingComplete = false;
      },
      error: (error) => {
        this.isOnboardingComplete = false;
        console.error('Failed to fetch onboard user details:', error);
      },
    });
  }

  OnbardingKYCInitiate() {
    this.submitted = true;

    this.onboardingForm.patchValue({
      consent: 'Y',
    });
    console.log('Onboard User Details:', this.onboardingForm.getRawValue());
    
    debugger;
    if (this.onboardingForm.invalid) {

      this.onboardingForm.markAllAsTouched(); // <-- force all fields to be touched
      return false;
    }


    this.aepsInstantPayService
      .AEPSOutletEkycInitiate(this.onboardingForm.getRawValue())
      .subscribe({
        next: (result: any) => {
          console.log('Onboard User Details 111 :', result);
          // for development only, remove in production
          if (result.statuscode === 'TXN') {
            this.toastr.success(result.status, 'Success');
            this.fso['otpReferenceID'].setValue(result.data.otpReferenceID);
            this.fso['hash'].setValue(result.data.hash);
            this.modal.open(this.valOTP, {
              backdrop: 'static',
              size: 'md',
              keyboard: false,
              centered: true,
            });
          } else {
            console.log('ddd');
            this.toastr.error(result.status, 'Error');
          }
        },
        error: (error) => {
          console.error('Failed to fetch onboard user details:', error);
          this.toastr.error(
            'Failed to fetch onboard user details:' + error,
            'Error'
          );
        },
      });
  }

  back() {
    this.valOTPForm.reset();
  }

  numberToWords(event: any) {
    this.amountInWords = this.commonService.numberToWords(event);
  }

  callback(response: any, caller: any) {
    caller.biometricdata = response;
    if (caller.biometricdata && caller.biometricdata['statusCode'] == '0') {
      caller.doSenderKyc();
    } else {
      caller.toastr.warning(
        'Unable to capture biomatric data. Please try again.'
      );
    }
  }

  getUserLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        this.latitude = position.coords.latitude;
        this.longitude = position.coords.longitude;
      });
    } else {
      console.log('User not allow');
    }
  }

  close() {
    console.log('User not allow');
    this.valOTPForm.reset();
    this.modal.dismissAll();
  }

  validateOTP() {
    console.log(this.valOTPForm.value);
    if (this.valOTPForm.invalid) {
      return false;
    }
    this.aepsInstantPayService
      .AEPSOutletEkycValidate(this.valOTPForm.value)
      .subscribe({
        next: (result: any) => {
          console.log('AEPSOutletEkycValidate User Details:', result);
          // for development only, remove in production
          if (result?.statuscode === 'TXN') {
            const Payload = {
              partnerId: this.currentUser.userId,
              outletId: result?.data?.outletId,
              userId: this.currentUser.userId,
              name: result?.data?.name,
              dateOfBirth: result?.data?.dateOfBirth ?? '1990-04-02',
              gender: result?.data?.gender,
              aadhaarNumber: this.f['aadhaar'].value, // this.fso['otpReferenceID'].setValue(result.data.otpReferenceID);
              mobileNumber: this.f['mobile'].value,
              bankName: this.f['bankIfsc'].value,
              ifscCode: this.f['bankIfsc'].value,
              accountNumber: this.f['bankAccountNo'].value,
              kycStatus: 'Verified',
              onboardingStatus: 'Completed',

              pincode: result?.data?.pincode,
              state: result?.data?.state,
              districtName: result?.data?.districtName,
              address: result?.data?.address,
              profilePic: result?.data?.profilePic,
              remarks: result?.ipay_uuid,
            };
            console.log('Payload: ', Payload);
            this.aepsInstantPayService
              .SaveAEPSOnboardUser(Payload, Payload.outletId)
              .subscribe({
                next: (result: any) => {
                  console.log('AEPSOutletEkycValidate User Details:', result);
                  // for development only, remove in production
                  this.isOnboardingComplete = true;
                  window.location.reload();
                },
                error: (error) => {
                  console.error('Failed to fetch onboard user details:', error);
                },
              });
          }
          else {
            this.toastr.error(result.status, 'Error');
          }
        },
        error: (error) => {
          console.error('Failed to fetch onboard user details:', error);
          this.toastr.error(
            'Failed to fetch onboard user details:' + error,
            'Error'
          );
        },
      });
  }
}
