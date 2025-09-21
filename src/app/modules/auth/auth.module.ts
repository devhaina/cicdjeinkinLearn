import { NgModule } from '@angular/core';
import { LoginComponent } from './login/login.component';
import { ErrorComponent } from './error/error.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { AuthRoutingModule } from './auth-routing.module';
import { ForgotPwdComponent } from './forgot-pwd/forgot-pwd.component';
import { ChangePwdComponent } from './change-pwd/change-pwd.component';
import { NgxCaptchaModule } from '@binssoft/ngx-captcha';
import { TwoFaComponent } from './two-fa/two-fa.component';
import { FormsModule } from '@angular/forms';
import { RecaptchaModule } from 'ng-recaptcha';

@NgModule({
  declarations: [LoginComponent,
   ErrorComponent,
   ForgotPwdComponent,
   ChangePwdComponent,
   TwoFaComponent   
  ],
  imports: [
    NgxCaptchaModule,
    SharedModule,
    AuthRoutingModule,
    FormsModule,
    RecaptchaModule
  ]
})
export class AuthModule { }
