import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ApiService } from './api.service';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { CookieService } from 'ngx-cookie-service';
import { EncryptionService } from './encryption.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ChangePwdComponent } from 'src/app/modules/auth/change-pwd/change-pwd.component';
import { TwoFaComponent } from 'src/app/modules/auth/two-fa/two-fa.component';
import { map } from 'rxjs';
import { MyAgreementComponent } from 'src/app/modules/channels/my-agreement/my-agreement.component';

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  public currentUser: any;
  adminUserCookies:any;
  mdpUserCookies:any;
  sdpUserCookies:any;
  posUserCookies:any;
  userCookies:any;
  samlData: any;
  userType = [1,2,3,4];
  constructor(
    private http: HttpClient,
    private api: ApiService,
    private router: Router,
    private cookieService: CookieService,
    private encryption: EncryptionService,
    public activeModal: NgbModal,
  ) {
  }

  login(loginRequest: any, randomNumber: any) {
    const httpHeader = new HttpHeaders({ token: (randomNumber) });
    const objHttpHeader = { headers: httpHeader };
    var LoginAPIUrl = environment.Setting.BaseAPIUrl + '/Login/Login';
    return this.http
      .post<any>(LoginAPIUrl, loginRequest, objHttpHeader)
      .pipe(
        map((res) => {
          if (res[0].userType == 0) {
           this.userCookies =  this.cookieService.get('AdminUser');
          }
           else if (res[0].userType == 1) {
           this.userCookies =  this.cookieService.get('MDPUser');
          }
           else if (res[0].userType == 2) {
            this.userCookies = this.cookieService.get('SDPUser');
          }
           else if (res[0].userType == 3) {
           this.userCookies =  this.cookieService.get('POSUser');
          }
          if (res && res[0].isForcePwd) {
            const data = {
              "userId": res[0].userId,
              "srcType": "FORCEPWDCHANGED",
              "userCode": res[0].userCode.trim().toUpperCase(),
              "sessionId": res[0].sessionId,
              "sessionKey": res[0].sessionKey,
              "currentPwd": "",
              "newPwd": "",
              "newConfirmPwd": ""
            }
            const modalRef = this.activeModal.open(ChangePwdComponent, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
            const modalInstance: ChangePwdComponent = modalRef.componentInstance;
            modalInstance.Data = data;
            modalInstance.isForgot = false;
          }
          else if (res && !res[0].isForcePwd) {
            sessionStorage.setItem('currentUser', JSON.stringify(res[0]));
            sessionStorage.setItem('AccessToken', 'Bearer ' + res[0].token);
            sessionStorage.setItem('sessionkey', res[0].sessionKey);
            if (this.userCookies && this.userCookies === this.encryption.encryptUsingAES256(loginRequest.userCode)) {
              if(this.userType.includes(res[0].userType) && res[0].agreementDate == null){
              this.activeModal.open(MyAgreementComponent, { backdrop: 'static', size: 'xl', keyboard: false, centered: true });
              }
              if (res[0].userId === 33 || res[0].userId === 24 || res[0].userId === 20982 || res[0].userId === 29) {
                this.router.navigate(['/service/bbps']);
              } else {
                this.router.navigate(['/home']);
              }
            }
            else {
              const data = {
                "logId": 0,
                "userId": res[0].userId,
                "agencyId": 0,
                "mobile": res[0].mobile,
                "otp": "",
                "srcType": "2FA",
                "reqType": "A"
              }
              this.sendOTPCode(data).subscribe(res => {
                 
                if (res) {
                  const modalRef = this.activeModal.open(TwoFaComponent, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
                  const modalInstance: TwoFaComponent = modalRef.componentInstance;
                  modalInstance.data = res;
                }
              })
            }
          }
        })
      )
  }

  clearSession() {
    // remove user from local storage to log user out
    sessionStorage.clear();
    this.router.navigate(['/auth/login']);
   // this.router.navigate(['/auth/login']).then(()=>{window.location.reload()});
  }

  logout() {
    var currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    const payload = {
      "sessionId": currentUser.sessionId,
      "userId": currentUser.userId
    }
     this.api.postWithHeader('Logout/Logout', payload).subscribe((Response:any)=>{
      sessionStorage.clear();
      this.router.navigate(['/auth/login']);
     })
  }

  sendCodeForResetPassword(data: any) {
    return this.api.user_post('Login/ForgotPassword', data);
  }

  sendOTPCode(data: any) {
    return this.api.postWithHeader('common/SendOTPValidate', data);
  }
  updatePassword(Data: any) {
    return this.api.user_post('Login/ChangePassword', Data);
  }

  getWalletBalance(data: any) {
    return this.api.postWithHeader('Partner/PartnerBalance', data)
  }

  getBrowserName() {
    const agent = window.navigator.userAgent.toLowerCase()
    switch (true) {
      case agent.indexOf('edge') > -1:
        return 'edge';
      case agent.indexOf('opr') > -1 && !!(<any>window).opr:
        return 'opera';
      case agent.indexOf('chrome') > -1 && !!(<any>window).chrome:
        return 'chrome';
      case agent.indexOf('trident') > -1:
        return 'ie';
      case agent.indexOf('firefox') > -1:
        return 'firefox';
      case agent.indexOf('safari') > -1:
        return 'safari';
      default:
        return 'other';
    }
  }
}
