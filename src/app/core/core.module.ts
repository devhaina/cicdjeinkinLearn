import { NgModule, Optional, SkipSelf, ErrorHandler } from '@angular/core';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { CurrencyPipe } from '@angular/common';
import { AuthGuard } from './guards/auth.guard';
import { throwIfAlreadyLoaded } from './guards/module-import.guard';
import { GlobalErrorHandlerService } from './handle-errors/global-error-handler.service';
import { GlobalHttpInterceptorService } from './handle-errors/global-http-interceptor.service';
import { ApiService } from './services/api.service';
import { AuthenticationService } from './services/authentication.service';
import { MessageService } from './services/message.service';

@NgModule({
    imports: [
        HttpClientModule
    ],
    providers: [
      CurrencyPipe,
      AuthGuard,
      ApiService,
      AuthenticationService,
      MessageService,
      { provide: ErrorHandler, useClass: GlobalErrorHandlerService },
      { provide: HTTP_INTERCEPTORS, useClass: GlobalHttpInterceptorService, multi: true }
    ]
})
export class CoreModule {
    constructor(@Optional() @SkipSelf() parentModule: CoreModule) {
        throwIfAlreadyLoaded(parentModule, 'CoreModule');
    }
}
