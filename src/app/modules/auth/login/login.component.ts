import { Component, OnInit} from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { ForgotPwdComponent } from '../forgot-pwd/forgot-pwd.component';
import { PasswordStrengthValidator } from 'src/app/core/validators/password-strength-validator';
import { NgxCaptchaService } from '@binssoft/ngx-captcha'
import { EncryptionService } from 'src/app/core/services/encryption.service';
import { CookieService } from 'ngx-cookie-service';
import { SpinnerVisibilityService } from 'ng-http-loader';
import { TwoFaComponent } from '../two-fa/two-fa.component';
import { DeviceDetectorService } from 'ngx-device-detector';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  submitted = false;
  returnUrl: any;
  captcha: string = '';
  modalReference: NgbModalRef | undefined;
  latitude: any = '';
  longitude: any = '';
  invalidCaptcha: string = '';
  deviceInfo: import("ngx-device-detector").DeviceInfo;
  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authenticationService: AuthenticationService,
    private titleService: Title,
    public activeModal: NgbModal,
    private toastr: ToastrService,
    private captchaService: NgxCaptchaService,
    private encryption: EncryptionService,
    private cookieService: CookieService,
    private spinner: SpinnerVisibilityService,
    private deviceService: DeviceDetectorService
  ) {
    this.deviceInfo = this.deviceService.getDeviceInfo();
  }
  captchaStatus: any = null;
  captchaConfig: any = {
    length: 4,
    cssClass: 'custom',
    back: {
      stroke: "#2F9688",
      solid: "#f2efd2"
    },
    font: {
      color: "#000000",
      size: "35px"
    }
  };

  ngOnInit() {

    if(sessionStorage.getItem('currentUser') != null){
      this.authenticationService.clearSession();
    }

    this.loginForm = this.formBuilder.group({
      usercode: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, PasswordStrengthValidator]],
      captcha: ['', [Validators.required]]
    });

    // get return url from route parameters or default to '/'
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';

    this.captchaService.captchStatus.subscribe((status) => {
      this.captchaStatus = status;
      if (status == false) {
        alert("Opps!\nCaptcha mismatch");
      } else if (status == true) {
        alert("Success!\nYou are right");
      }
    });
    this.getUserLocation();
    this.generateCaptcha();
  }

  // convenience getter for easy access to form fields
  get f() {
    return this.loginForm.controls;
  }

  onSubmit() {
      this.submitted = true;
      // stop here if form is invalid
      if (this.loginForm.invalid) {
        return false;
      }
      if(this.f['captcha'].value.toUpperCase() != this.captchaObj.captchaText){
        this.invalidCaptcha = 'Invalid Captcha';
        return false;
      }else{
        this.invalidCaptcha = '';
      }
    const self = this;
    this.loading = true;
    this.spinner.show();
    const randomNumber = this.encryption.getRandomNumber();
    const encryptedPassword = this.encryption.encryptUsingAES256(this.f['password'].value, randomNumber);
    // if(((this.f['usercode'].value.trim()).trim().toUpperCase().includes('POS')) && this.latitude == '' || this.longitude == ''){
    //   this.toastr.warning('Please enable location or refresh page.');
    //   this.spinner.hide();
    //   return false;
    // }
    const loginRequest = {
      "userCode": (this.f['usercode'].value.trim()).trim().toUpperCase(),
      "password": encryptedPassword,
      "ipAddress": "",
      "deviceType": "PC",
      "browser": this.authenticationService.getBrowserName(),
      "description": this.deviceInfo.userAgent,
      "loginMode": "W",
      "deviceId": "",
      "latitude": this.latitude,
      "longitude": this.longitude
    }
    this.authenticationService
      .login(loginRequest, randomNumber)
      .subscribe({
        next(data: any) {
          self.loading = false;
          self.spinner.hide();
          if (self.returnUrl !== '/') {
            self.router.navigateByUrl(self.returnUrl).then(()=>{window.location.reload()});
          }
          // else{
          //   self.router.navigate(['/home']);
          // }
        },
        error: (err: any) => {
        },
        complete: () => {
          10;
        },
      });
  }

  openForgotPasswordPopup() {
    this.activeModal.open(ForgotPwdComponent, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
  }

  resetForm() {
    this.loginForm.reset();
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
  generateCaptcha() {
    this.captchaObj.captchaText = Math.random().toString(26).slice(2, 7).toUpperCase()
    const canvas = document.createElement('canvas');
    const context: any = canvas.getContext('2d');
    canvas.width = 200;
    canvas.height = 50;
    context.fillStyle = 'transparent';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.font = '25px Themes';
    context.letterSpacing = '20px';
    context.fillStyle = '#222';
    // context.shadowColor = 'rgb(47 83 159 / 68%)';
    context.shadowOffsetX = 1;
    context.shadowOffsetY = 3;
    context.fillText(this.captchaObj.captchaText, 30, 35);
    this.captchaObj.captchaImageSrc = canvas.toDataURL();
  }
  public captchaObj: any = {
    captchaText: '',
    captchaImageSrc: '',
  };
}

