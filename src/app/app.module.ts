import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { CoreModule } from './core/core.module';
import { ToastrModule } from 'ngx-toastr';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { NotFoundComponent } from './modules/not-found/not-found.component';
import { NotAuthorizeComponent } from './not-authorize/not-authorize.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from './shared/shared.module';
import { HeaderComponent } from './layouts/header/header.component';
import { FooterComponent } from './layouts/footer/footer.component';
import { MenuComponent } from './layouts/menu/menu.component';
import { HomeComponent } from './layouts/home/home.component';
import { WelcomepageComponent } from './layouts/welcomepage/welcomepage.component';
import { TransactionReportComponent } from './modules/reports/transaction-report/transaction-report.component';
// //import { NgxCaptchaModule } from '@binssoft/ngx-captcha';
// import { PlatformModule } from '@angular/cdk/platform';
import { NgHttpLoaderModule } from 'ng-http-loader';
import { AddPartnerComponent } from './modules/channels/add-partner/add-partner.component';
import { PartnerVerificationComponent } from './modules/channels/partner-verification/partner-verification.component';
import { EkycVerificationComponent } from './modules/channels/ekyc-verification/ekyc-verification.component';
import { ServiceCommissionComponent } from './modules/channels/service-commission/service-commission.component';
import { PartnerFreezeLimitComponent } from './modules/channels/partner-freeze-limit/partner-freeze-limit.component';
import { AddAccountComponent } from './modules/channels/add-account/add-account.component';
import { UserListComponent } from './modules/admin/user-list/user-list.component';
import { AddBulletinComponent } from './modules/admin/add-bulletin/add-bulletin.component';
import { ActiveDeactiveServiceComponent } from './modules/admin/active-deactive-service/active-deactive-service.component';
import { TransactionRefundComponent } from './modules/admin/transaction-refund/transaction-refund.component';
import { BankTopupChargeComponent } from './modules/admin/bank-topup-charge/bank-topup-charge.component';
import { MobileDthRechargeComponent } from './modules/service/mobile-dth-recharge/mobile-dth-recharge.component';
import { BbpsComponent } from './modules/service/bbps/bbps.component';
import { AepsComponent } from './modules/service/aeps/aeps.component';
import { NewComplaintComponent } from './modules/complaints/new-complaint/new-complaint.component';
import { ViewComplaintComponent } from './modules/complaints/view-complaint/view-complaint.component';
import { LedgerReportComponent } from './modules/reports/ledger-report/ledger-report.component';
import { AccountVerificationComponent } from './modules/channels/account-verification/account-verification.component';
import { NewTopupRequestComponent } from './modules/Wallet/new-topup-request/new-topup-request.component';
import { TopupVerificationComponent } from './modules/Wallet/topup-verification/topup-verification.component';
import { PartnerTopupComponent } from './modules/Wallet/partner-topup/partner-topup.component';
import { TopupWithdrawalComponent } from './modules/Wallet/topup-withdrawal/topup-withdrawal.component';
import { MoneyTransferComponent } from './modules/service/money-transfer/money-transfer.component';
import { OnusCommissionReportComponent } from './modules/reports/onus-commission-report/onus-commission-report.component';
import { AddDocumentComponent } from './modules/channels/add-document/add-document.component';
import { WalletToAccountComponent } from './modules/Wallet/wallet-to-account/wallet-to-account.component';
import { UserProfileComponent } from './modules/user/user-profile/user-profile.component';
import { MDistributorListReportComponent } from './modules/reports/mdistributor-list-report/mdistributor-list-report.component';
import { PartnerCommissionReportComponent } from './modules/reports/partner-commission-report/partner-commission-report.component';
import { TransferReportComponent } from './modules/reports/transfer-report/transfer-report.component';
import { TopupReportComponent } from './modules/reports/topup-report/topup-report.component';
import { BnNgIdleService } from 'bn-ng-idle';
import { VendorWiseTxnReportComponent } from './modules/reports/vendor-wise-txn-report/vendor-wise-txn-report.component';
import { PartnerEodBalanceReportComponent } from './modules/reports/partner-eod-balance-report/partner-eod-balance-report.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { replyComplaintComponent } from './modules/complaints/reply-complaint/reply-complaint.component';
import { PaySprintDmtComponent } from './modules/service/pay-sprint-dmt/pay-sprint-dmt.component';
import { PaySprintCreditCardPaymentComponent } from './modules/service/paysprint-credit-card-payment/paysprint-credit-card-payment.component';
import { EasebuzzPaymentGatewayComponent } from './modules/Wallet/easebuzz-payment-gateway/easebuzz-payment-gateway.component';
import { EasebuzzPgResponseComponent } from './modules/Wallet/easebuzz-pg-response/easebuzz-pg-response.component';
import { TransactionPrintReportComponent } from './shared/reports/transaction-print-report/transaction-print-report.component';
import { MyAgreementComponent } from './modules/channels/my-agreement/my-agreement.component';
import { CommissionSetupComponent } from './modules/admin/commission-setup/commission-setup.component';
import { TxnHistoryComponent } from './modules/service/dmt-txn-history/txn-history.component';
import { ImportPgCommSetupComponent } from './modules/admin/import-pg-comm-setup/import-pg-comm-setup.component';
import { AddManagersComponent } from './modules/admin/add-managers/add-managers.component';
import { InstantpayCreditCardPaymentComponent } from './modules/service/instantpay-credit-card-payment/instantpay-credit-card-payment.component';
import { ServiceBlockComponent } from './modules/admin/service-block/service-block.component';
import { PgAgreementComponent } from './modules/channels/pg-agreement/pg-agreement.component';
import { AepsTwoFaComponent } from './modules/service/aeps-two-fa/aeps-two-fa.component';
import { TransactionSummaryReportComponent } from './modules/reports/transaction-summary-report/transaction-summary-report.component';
import { AggregatorBalanceComponent } from './modules/admin/aggregator-balance/aggregator-balance.component';
import { ChangePartnerParentComponent } from './modules/channels/change-partner-parent/change-partner-parent.component';
import { PartnerReportComponent } from './modules/reports/partner-report/partner-report.component';
import { IaepsComponent } from './modules/service/iaeps/iaeps.component';
import { IaepsTwoFaComponent } from './modules/service/iaeps-two-fa/iaeps-two-fa.component';
import { RazorpayGetewayComponent } from './modules/Wallet/razorpay-gateway/razorpay-gateway.component';
import { RefundLogReportComponent } from './modules/reports/refund-log-report/refund-log-report.component';
import { UpdateRazorpayTransactionComponent } from './modules/admin/update-razorpay-transaction/update-razorpay-transaction.component';
import { PaymentGatewayTransactionComponent } from './modules/admin/payment-gateway-transaction/payment-gateway-transaction.component';
import { RpWalletToAccountComponent } from './modules/Wallet/rp-wallet-to-account/rp-wallet-to-account.component';
import { BranchxCreditCardPaymentComponent } from './modules/service/branchx-credit-card-payment/branchx-credit-card-payment.component';
import { PgCommissionSetupComponent } from './modules/admin/pg-commission-setup/pg-commission-setup.component';
import { UnlimitPaymentGatewayComponent } from './modules/Wallet/unlimit-payment-gateway/unlimit-payment-gateway.component';
import { CashfreePgComponent } from './modules/Wallet/cashfree-pg/cashfree-pg.component';
import { MswipePaymentGatewayComponent } from './modules/Wallet/mswipe-payment-gateway/mswipe-payment-gateway.component';
import { ProcessMswipeTopupComponent } from './modules/admin/process-mswipe-topup/process-mswipe-topup.component';
import { PartnerDashboardComponent } from './modules/dashboard/partner-dashboard/partner-dashboard.component';
import {NgChartsModule} from 'ng2-charts';
import { DistributorDashboardComponent } from './modules/dashboard/distributor-dashboard/distributor-dashboard.component';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { InstantpayPpiComponent } from './modules/service/instantpay-ppi/instantpay-ppi.component';
import { RunPaisaPaymentGatewayComponent } from './modules/Wallet/run-paisa-payment-gateway/run-paisa-payment-gateway.component';
import { GoPayFtPaymentGatewayComponent } from './modules/Wallet/go-pay-ft-payment-gateway/go-pay-ft-payment-gateway.component';
import { GoPayWalletToAccountComponent } from './modules/Wallet/go-pay-wallet-to-account/go-pay-wallet-to-account.component';
import { GoPayUtPaymentGatewayComponent } from './modules/Wallet/go-pay-ut-payment-gateway/go-pay-ut-payment-gateway.component';
import { BharatConnectComponent } from './modules/service/bharat-connect/bharat-connect.component';
import { BharatConnectComplaintDialogComponent } from './modules/service/bharat-connect/bharat-connect-complaint-dialog/bharat-connect-complaint-dialog.component';
import { BharatConnectTxnReceiptComponent } from './modules/service/bharat-connect/bharat-connect-txn-receipt/bharat-connect-txn-receipt.component';
import { DashboardReportComponent } from './modules/reports/dashboard-report/dashboard-report.component';
import { AutoPePaymentGatewayComponent } from './modules/Wallet/auto-pe-payment-gateway/auto-pe-payment-gateway.component';
import { TransferCcComponent } from './modules/transfer-cc/transfer-cc.component';
import { TransferCcCardListComponent } from './modules/admin/transfer-cc/transfer-cc-card-list/transfer-cc-card-list.component';
import { AutoPeLandingComponent } from './modules/pg/auto-pe-landing/auto-pe-landing.component';
import { UnlimitFtPaymentGatewayComponent } from './modules/Wallet/unlimit-ft-payment-gateway/unlimit-ft-payment-gateway.component';
import { PayUAbcPaymentGatewayComponent } from './modules/Wallet/pay-u-abc-payment-gateway/pay-u-abc-payment-gateway.component';
import { InstantpayAepsComponent } from './modules/service/instantpay-aeps/instantpay-aeps.component';
import { IpAepsServiceComponent } from './modules/service/instantpay-aeps/ip-aeps-service/ip-aeps-service.component';
import { IpaepsTwoFaComponent } from './modules/service/instantpay-aeps/ipaeps-two-fa/ipaeps-two-fa.component';
import { PgWiseCommissionReportComponent } from './modules/reports/pg-wise-commission-report/pg-wise-commission-report.component';
import { CommissionSummaryReportComponent } from './modules/reports/commission-summary-report/commission-summary-report.component';
import { PayUPgComponent } from './modules/Wallet/pay-u-pg/pay-u-pg.component';
import { DigiSevaPgReportComponent } from './modules/reports/digi-seva-pg-report/digi-seva-pg-report.component';
import { InstantPayWalletToAccountComponent } from './modules/Wallet/instant-pay-wallet-to-account/instant-pay-wallet-to-account.component';
import { CardChargeReportComponent } from './modules/reports/card-charge-report/card-charge-report.component';
import { TopupTransactionReportComponent } from './modules/reports/topup-transaction-report/topup-transaction-report.component';
import { CashfreeFtPgComponent } from './modules/pg/cashfree-ft-pg/cashfree-ft-pg.component';
import { UploadTransferCcComponent } from './modules/admin/transfer-cc/upload-transfer-cc/upload-transfer-cc.component';
import { DmtWalletToAccountComponent } from './modules/Wallet/dmt-wallet-to-account/dmt-wallet-to-account.component';
import { TransferCcEnrollUserListComponent } from './modules/admin/transfer-cc/transfer-cc-enroll-user-list/transfer-cc-enroll-user-list.component';
import { TransactionLimitConfigComponent } from './modules/admin/configuration/transaction-limit-config/transaction-limit-config.component';
import { TransferCcAccountListComponent } from './modules/admin/transfer-cc/transfer-cc-account-list/transfer-cc-account-list.component';
import { DmtCommissionConfigurationComponent } from './modules/admin/configuration/dmt-commission-configuration/dmt-commission-configuration.component';
import { DmtWatSettingComponent } from './modules/admin/configuration/dmt-wat-setting/dmt-wat-setting.component';
import { OpenMoneyFtPgComponent } from './modules/pg/open-money-ft/open-money-ft-pg/open-money-ft-pg.component';

@NgModule({
  declarations: [
    AppComponent,
    NotFoundComponent,
    NotAuthorizeComponent,
    HeaderComponent,
    FooterComponent,
    MenuComponent,
    HomeComponent,
    WelcomepageComponent,
    TransactionReportComponent,
    AddPartnerComponent,
    PartnerVerificationComponent,
    EkycVerificationComponent,
    ServiceCommissionComponent,
    PartnerFreezeLimitComponent,
    AddAccountComponent,
    AccountVerificationComponent,
    NewTopupRequestComponent,
    TopupVerificationComponent,
    PartnerTopupComponent,
    TopupWithdrawalComponent,
    UserListComponent,
    AddBulletinComponent,
    ActiveDeactiveServiceComponent,
    TransactionRefundComponent,
    BankTopupChargeComponent,
    MobileDthRechargeComponent,
    BbpsComponent,
    AepsComponent,
    NewComplaintComponent,
    ViewComplaintComponent,
    LedgerReportComponent,
    MoneyTransferComponent,
    OnusCommissionReportComponent,
    AddDocumentComponent,
    WalletToAccountComponent,
    UserProfileComponent,
    MDistributorListReportComponent,
    TransactionPrintReportComponent,
    PartnerCommissionReportComponent,
    TransferReportComponent,
    TopupReportComponent,
    VendorWiseTxnReportComponent,
    PartnerEodBalanceReportComponent,
    replyComplaintComponent,
    PaySprintDmtComponent,
    PaySprintCreditCardPaymentComponent,
    EasebuzzPaymentGatewayComponent,
    EasebuzzPgResponseComponent,
    MyAgreementComponent,
    CommissionSetupComponent,
    TxnHistoryComponent,
    ImportPgCommSetupComponent,
    AddManagersComponent,
    InstantpayCreditCardPaymentComponent,
    ServiceBlockComponent,
    PgAgreementComponent,
    AepsTwoFaComponent,
    TransactionSummaryReportComponent,
    AggregatorBalanceComponent,
    ChangePartnerParentComponent,
    PartnerReportComponent,
    IaepsComponent,
    IaepsTwoFaComponent,
    RazorpayGetewayComponent,
    RefundLogReportComponent,
    UpdateRazorpayTransactionComponent,
    PaymentGatewayTransactionComponent,
    RpWalletToAccountComponent,
    BranchxCreditCardPaymentComponent,
    PgCommissionSetupComponent,
    UnlimitPaymentGatewayComponent,
    CashfreePgComponent,
    MswipePaymentGatewayComponent,
    ProcessMswipeTopupComponent,
    PartnerDashboardComponent,
    DistributorDashboardComponent,
    ProcessMswipeTopupComponent,
    InstantpayPpiComponent,
    RunPaisaPaymentGatewayComponent,
    GoPayFtPaymentGatewayComponent,
    GoPayWalletToAccountComponent,
    GoPayUtPaymentGatewayComponent,
    AutoPePaymentGatewayComponent, 
    InstantpayAepsComponent, IpAepsServiceComponent, IpaepsTwoFaComponent,
    BharatConnectComponent,
    BharatConnectComplaintDialogComponent,
    BharatConnectTxnReceiptComponent,
    DashboardReportComponent,
    AutoPePaymentGatewayComponent,
    TransferCcComponent,
    TransferCcCardListComponent,
    AutoPeLandingComponent,
    UnlimitFtPaymentGatewayComponent,
    PayUAbcPaymentGatewayComponent,
    PgWiseCommissionReportComponent,
    CommissionSummaryReportComponent,
    PayUPgComponent,
    DigiSevaPgReportComponent,
    InstantPayWalletToAccountComponent,
    CardChargeReportComponent,
    CashfreeFtPgComponent,
    UploadTransferCcComponent,
    TopupTransactionReportComponent,
    DmtWalletToAccountComponent,
    TransferCcEnrollUserListComponent,
    TransactionLimitConfigComponent,
    TransferCcAccountListComponent,
    DmtCommissionConfigurationComponent,
    DmtWatSettingComponent,
    OpenMoneyFtPgComponent
  ],
  imports: [
    CoreModule,
    SharedModule,
    BrowserModule,
    FormsModule ,
    ReactiveFormsModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    ToastrModule.forRoot(),
    NgHttpLoaderModule.forRoot(),
    NgSelectModule,
    NgChartsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatIconModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule

    ],
  exports:[],
  providers: [BnNgIdleService],
  bootstrap: [AppComponent]

})
export class AppModule { }
