import { Component, OnInit, ViewChild } from '@angular/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { SpinnerVisibilityService } from 'ng-http-loader';
import { ToastrService } from 'ngx-toastr';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { EncryptionService } from 'src/app/core/services/encryption.service';
import { MessageService } from 'src/app/core/services/message.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-change-pwd',
  templateUrl: './change-pwd.component.html',
  styleUrls: ['./change-pwd.component.scss'],
})
export class ChangePwdComponent implements OnInit {
  form: any;
  submitted = false;
  userFirstname: any;
  data: any;
  loginData: any;
  Data: any;
  isForgot: any;
  inputText: any;

  @ViewChild('input') vc: any;
  constructor(
    private formBuilder: FormBuilder,
    private auth: AuthenticationService,
    private msg: MessageService,
    private router: Router,
    public activeModal: NgbActiveModal,
    private encryption: EncryptionService,
    private spinner: SpinnerVisibilityService,
    private toastr: ToastrService
  ) { }

  ngOnInit() {

    this.inputText = this.isForgot == true ? 'OTP' : 'Current Password';
    this.form = this.formBuilder.group(
      {
        currentpwd: [
          '',
          [
            Validators.required,
            ,
            !this.isForgot ? Validators.minLength(8) : Validators.nullValidator,
            !this.isForgot ? Validators.pattern(environment.regex.password) : Validators.nullValidator,
          ],
        ],
        newpwd: [
          '',
          [
            Validators.required,
            Validators.minLength(8),
            Validators.pattern(environment.regex.password),
          ],
        ],
        confpwd: ['', [Validators.required]]
      },
      { validators: MustMatch('newpwd', 'confpwd') }
    );
  }

  get formHasErrors() {
    return (
      (this.f.currentpwd.dirty && this.f.currentpwd.touched && this.f.currentpwd.errors) ||
      (this.f.newpwd.dirty && this.f.newpwd.touched && this.f.newpwd.errors) ||
      (this.f.confpwd.dirty && this.f.confpwd.touched && this.f.confpwd.errors)
    );
  }

  // convenience getter for easy access to form fields
  get f() {
    return this.form.controls;
  }

  changepassword() {
    this.submitted = true;
    if (!this.form.valid) {
      return;
    }
    this.spinner.show();
    if (this.f.currentpwd.value != this.f.newpwd.value && this.Data) {
      this.Data.currentPwd = this.encryption.encryptUsingAES256(this.f.currentpwd.value);
      this.Data.newPwd = this.encryption.encryptUsingAES256(this.f.newpwd.value);
      this.Data.newConfirmPwd = this.encryption.encryptUsingAES256(this.f.confpwd.value);
      this.auth.updatePassword(this.Data).subscribe((passwordResponse: any) => {
        if (passwordResponse.responseCode === '00') {
          this.spinner.hide()
          this.toastr.success(passwordResponse.responseMessage);
          this.activeModal.close(false);
        } else {
          this.toastr.warning(passwordResponse.responseMessage);
        }
      });
    }
  }

  ngAfterViewInit() { this.vc.nativeElement.focus() }
}

function MustMatch(controlName: string, matchingControlName: string) {
  return (formGroup: FormGroup) => {
    const control = formGroup.controls[controlName];
    const matchingControl = formGroup.controls[matchingControlName];

    if (matchingControl.errors && !matchingControl.errors['mustMatch']) {
      // return if another validator has already found an error on the matchingControl
      return;
    }

    // set error on matchingControl if validation fails
    if (control.value !== matchingControl.value) {
      matchingControl.setErrors({ mustMatch: true });
    } else {
      matchingControl.setErrors(null);
    }
  };
}
