import { EncryptionService } from './../../../core/services/encryption.service';
import { Component, OnInit, Inject, ViewChild } from '@angular/core';
import { FormGroup, Validators, FormBuilder, MinLengthValidator } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';
import { NgbActiveModal, NgbModalRef, NgbDateStruct, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import * as CryptoJS from 'crypto-ts';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { MessageService } from 'src/app/core/services/message.service';
import { environment } from 'src/environments/environment';
import { lastValueFrom } from 'rxjs';
import { ChangePwdComponent } from '../change-pwd/change-pwd.component';
import { SpinnerVisibilityService } from 'ng-http-loader';

@Component({
  selector: 'app-forgot-pwd',
  templateUrl: './forgot-pwd.component.html',
  styleUrls: ['./forgot-pwd.component.scss'],
})
export class ForgotPwdComponent implements OnInit {
  form: any;
  submitted = false;
  userFirstname: any;
  data: any;
  @ViewChild('input') vc: any;
  constructor(
    private formBuilder: FormBuilder,
    private auth: AuthenticationService,
    private encryption: EncryptionService,
    private msg: MessageService,
    private toastr: ToastrService,
    private router: Router,
    private activeModal: NgbModal,
    private activeModalNGB: NgbActiveModal,
    private spinner: SpinnerVisibilityService
  ) {}

  ngOnInit() {
    this.form = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email,Validators.pattern(environment.regex.email)]],
      userId: ['', [Validators.required,Validators.minLength(3)]]
    });
  }

  // convenience getter for easy access to form fields
  get f() {
    return this.form.controls;
  }

   sendResetCode() {
    this.submitted = true;
    if (!this.form.valid) {
      return;
    }
    const userData = {
      "userCode": this.f.userId.value.trim().toUpperCase(),
      "emailId": this.f.email.value,
      "loginMode": "W"
    };
    try {
      this.spinner.show();
      this.auth.sendCodeForResetPassword(userData).subscribe(result=>{
        if(result){
          this.spinner.hide();
          const data =  {
            "logId":parseInt(result.logId),
            "srcType": result.srcType,
            "userCode": result.userCode.trim().toUpperCase(),
            "sessionId": result.sessionId,
            "sessionKey": result.sessionKey,
            "currentPwd": "",
            "newPwd": "",
            "newConfirmPwd": "",
            "OTP":"",
            "mobile":result.mobile,
            "userId":result.userId
          }
          this.activeModalNGB.close();
          const modalRef = this.activeModal.open(ChangePwdComponent, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
          const modalInstance: ChangePwdComponent = modalRef.componentInstance;
          modalInstance.Data = data;
          modalInstance.isForgot = true;
        }
      })
    } catch (err) {
      this.spinner.hide();
      this.msg.showMessage('Warning', { body: `Can't complete this request` });
      this.toastr.error(`Can't complete this request.`);
    }
  }
  close(a: any) {
    this.activeModalNGB.close(true);
  }
  
  ngAfterViewInit() {this.vc.nativeElement.focus()}
}
