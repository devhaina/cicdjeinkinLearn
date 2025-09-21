import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { SpinnerVisibilityService } from 'ng-http-loader';
import { CookieService } from 'ngx-cookie-service';
import { ToastrService } from 'ngx-toastr';
import { Subscription, timer } from 'rxjs';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { CommonService } from 'src/app/core/services/common.service';
import { EncryptionService } from 'src/app/core/services/encryption.service';
import { MessageService } from 'src/app/core/services/message.service';
import { environment } from 'src/environments/environment';
import { MyAgreementComponent } from '../../channels/my-agreement/my-agreement.component';

@Component({
  selector: 'app-two-fa',
  templateUrl: './two-fa.component.html',
  styleUrls: ['./two-fa.component.css']
})
export class TwoFaComponent {
  OTP: any;
  data: any;
  currentUser: any;
  message: any = '';
  display: any;
  countDown: any;
  counter = 1800;
  tick = 1000;
  expiredDate: Date;
  userType = [1,2,3,4];
  constructor(
    private auth: AuthenticationService,
    private msg: MessageService,
    private toastr: ToastrService,
    private activeModal: NgbModal,
    private activeModalNGB: NgbActiveModal,
    private spinner: SpinnerVisibilityService,
    private router: Router,
    private cookieService: CookieService,
    private encryption: EncryptionService,
    private common: CommonService
  ) {

  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.timer(1);
  }

  sendOTP() {
    const data = {
      "logId": this.data.logId,
      "userId": this.data.userId,
      "agencyId": 0,
      "mobile": this.data.mobile,
      "otp": this.OTP.toString(),
      "srcType": "2FA",
      "reqType": "V"
    }
    this.auth.sendOTPCode(data).subscribe(res => {
      if (res) {
        this.close(false);
        this.expiredDate = new Date();
        const currentMonth = this.expiredDate.getMonth();
        this.expiredDate = new Date(this.expiredDate.getFullYear(), currentMonth + environment.cookiesExpiredMonth, this.expiredDate.getDate());
        const userCode = this.encryption.encryptUsingAES256(this.currentUser.userCode);
        if (this.currentUser.userType == 0) {
          this.cookieService.set('AdminUser', userCode, this.expiredDate,'/');
        }
         else if (this.currentUser.userType == 1) {
          this.cookieService.set('MDPUser', userCode, this.expiredDate, '/');
        }
         else if (this.currentUser.userType == 2) {
          this.cookieService.set('SDPUser', userCode, this.expiredDate, '/');
        }
         else if (this.currentUser.userType == 3) {
          this.cookieService.set('POSUser', userCode, this.expiredDate, '/');
        }
         else if (this.currentUser.userType == 7) {
          this.cookieService.set('DOSUser', userCode, this.expiredDate, '/');
        }
        this.router.navigate(['/home']);
        if(this.userType.includes(this.currentUser.userType) && this.currentUser.agreementDate == null){
          this.activeModal.open(MyAgreementComponent, { backdrop: 'static', size: 'xl', keyboard: false, centered: true });
        }
      }
    })
  }

  resendOtp() {
    const data = {
      "logId": 0,
      "userId": this.currentUser.userId,
      "agencyId": 0,
      "mobile": this.currentUser.mobile,
      "otp": "",
      "srcType": "2FA",
      "reqType": "A"
    }
    this.auth.sendOTPCode(data).subscribe((res: any) => {
      if (res) {
        this.message = res.description;
      }
    })
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }


  ngOnDestroy() {
    this.countDown = null;
  }

  timer(minute: any) {
    // let minute = 1;
    let seconds: number = minute * 60;
    let textSec: any = "0";
    let statSec: number = 60;

    const prefix = minute < 10 ? "0" : "";

    const timer = setInterval(() => {
      seconds--;
      if (statSec != 0) statSec--;
      else statSec = 59;

      if (statSec < 10) {
        textSec = "0" + statSec;
      } else textSec = statSec;

      this.display = `${prefix}${Math.floor(seconds / 60)}:${textSec}`;

      if (seconds == 0) {
        clearInterval(timer);
      }
    }, 1000);
  }

  numberOnly(event: any): boolean {
    return this.common.numberOnly(event);
  }
}
