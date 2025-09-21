import { NgModule} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MessageComponent } from './components/message';
import { AgGridModule } from 'ag-grid-angular';
import { AgGridViewComponent } from './components/ag-grid-view/ag-grid-view.component';
import { NgbDate,NgbDateParserFormatter,NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AutoFocusDirective } from './directives/auto-focus.directive';
import { DatePickerCalanderComponent } from './date-picker-calander/date-picker-calander.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NgbDateCustomParserFormatter } from '../core/services/NgbDateCustomParserFormatter.service';
import { ActionItemsAgGridComponent } from './components/action-items-ag-grid/action-items-ag-grid.component';
import { TopupVerificationModalComponent } from '../modules/Wallet/topup-verification-modal/topup-verification-modal.component';
import { AccordionComponent } from './components/accordion/accordion.component';
import { AccordionItemComponent } from './components/accordion-item/accordion-item.component';
import { TncComponent } from './components/tnc/tnc.component';
import { AdvisoryComponent } from './components/advisory/advisory.component';
import { DmtTransactionReceiptComponent } from './reports/dmt-transaction-receipt/dmt-transaction-receipt.component';
import { AepsTransactionReceiptComponent } from './reports/aeps-transaction-receipt/aeps-transaction-receipt.component';
import { CreditCardReceiptComponent } from './reports/credit-card-receipt/credit-card-receipt.component';
import { WalletToAccountTransactionReceiptComponent } from './reports/wallet-to-account-transaction-receipt/wallet-to-account-transaction-receipt.component';
import { PrivacyPolicyComponent } from './components/privacy-policy/privacy-policy.component';
import { TermsConditionComponent } from './components/terms-condition/terms-condition.component';
import { BbpsTransactionReceiptComponent } from './reports/bbps-transaction-receipt/bbps-transaction-receipt.component';
import { PgCommissionChargeModalComponent } from '../modules/Wallet/pg-commission-charge-modal/pg-commission-charge-modal.component';
import { FilterListPipe } from './filters/filter-list.pipe';
import { IpAepsTransactionReceiptComponent } from './reports/ip-aeps-transaction-receipt/ip-aeps-transaction-receipt.component';
import { UppercaseDirective } from './directives/uppercase.directive';


@NgModule({
  declarations: [
    MessageComponent,
    AgGridViewComponent,
    AutoFocusDirective,
    DatePickerCalanderComponent,
    ActionItemsAgGridComponent,
    TopupVerificationModalComponent,
    AccordionComponent,
    AccordionItemComponent,
    WalletToAccountTransactionReceiptComponent,
    TncComponent,
    AdvisoryComponent,
    DmtTransactionReceiptComponent,
    AepsTransactionReceiptComponent,
    CreditCardReceiptComponent,
    PrivacyPolicyComponent,
    TermsConditionComponent,
    BbpsTransactionReceiptComponent,
    PgCommissionChargeModalComponent,
    FilterListPipe,
    IpAepsTransactionReceiptComponent,
    UppercaseDirective
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    AgGridModule,
    NgbModule
  ],
  exports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    AgGridViewComponent,
    NgbModule,
    DatePickerCalanderComponent,
    AccordionComponent,
    AccordionItemComponent,
    FilterListPipe
  ],
  providers: [{provide: NgbDateParserFormatter, useClass: NgbDateCustomParserFormatter}]
})
export class SharedModule { }
