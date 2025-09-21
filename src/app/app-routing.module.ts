import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NotFoundComponent } from './modules/not-found/not-found.component';
import { NotAuthorizeComponent } from './not-authorize/not-authorize.component';
import { HomeComponent } from './layouts/home/home.component';
import { WelcomepageComponent } from './layouts/welcomepage/welcomepage.component';
import { TransactionReportComponent } from './modules/reports/transaction-report/transaction-report.component';
import { AuthGuard } from './core/guards';
import { LedgerReportComponent } from './modules/reports/ledger-report/ledger-report.component';
import { TopupReportComponent } from './modules/reports/topup-report/topup-report.component';
import { TransferReportComponent } from './modules/reports/transfer-report/transfer-report.component';
import { PartnerCommissionReportComponent } from './modules/reports/partner-commission-report/partner-commission-report.component';
import { OnusCommissionReportComponent } from './modules/reports/onus-commission-report/onus-commission-report.component';
import { UserListComponent } from './modules/admin/user-list/user-list.component';
import { ActiveDeactiveServiceComponent } from './modules/admin/active-deactive-service/active-deactive-service.component';
import { AddBulletinComponent } from './modules/admin/add-bulletin/add-bulletin.component';
import { BankTopupChargeComponent } from './modules/admin/bank-topup-charge/bank-topup-charge.component';
import { AccountVerificationComponent } from './modules/channels/account-verification/account-verification.component';
import { AddAccountComponent } from './modules/channels/add-account/add-account.component';
import { AddPartnerComponent } from './modules/channels/add-partner/add-partner.component';
import { EkycVerificationComponent } from './modules/channels/ekyc-verification/ekyc-verification.component';
import { PartnerFreezeLimitComponent } from './modules/channels/partner-freeze-limit/partner-freeze-limit.component';
import { PartnerVerificationComponent } from './modules/channels/partner-verification/partner-verification.component';
import { ServiceCommissionComponent } from './modules/channels/service-commission/service-commission.component';
import { NewTopupRequestComponent } from './modules/Wallet/new-topup-request/new-topup-request.component';
import { PartnerTopupComponent } from './modules/Wallet/partner-topup/partner-topup.component';
import { TopupVerificationComponent } from './modules/Wallet/topup-verification/topup-verification.component';
import { TopupWithdrawalComponent } from './modules/Wallet/topup-withdrawal/topup-withdrawal.component';
import { NewComplaintComponent } from './modules/complaints/new-complaint/new-complaint.component';
import { ViewComplaintComponent } from './modules/complaints/view-complaint/view-complaint.component';
import { MoneyTransferComponent } from './modules/service/money-transfer/money-transfer.component';
import { AepsComponent } from './modules/service/aeps/aeps.component';
import { BbpsComponent } from './modules/service/bbps/bbps.component';
import { MobileDthRechargeComponent } from './modules/service/mobile-dth-recharge/mobile-dth-recharge.component';
import { TransactionRefundComponent } from './modules/admin/transaction-refund/transaction-refund.component';
import { WalletToAccountComponent } from './modules/Wallet/wallet-to-account/wallet-to-account.component';
import { AddDocumentComponent } from './modules/channels/add-document/add-document.component';
import { UserProfileComponent } from './modules/user/user-profile/user-profile.component';
import { MDistributorListReportComponent } from './modules/reports/mdistributor-list-report/mdistributor-list-report.component';
import { VendorWiseTxnReportComponent } from './modules/reports/vendor-wise-txn-report/vendor-wise-txn-report.component';
import { PartnerEodBalanceReportComponent } from './modules/reports/partner-eod-balance-report/partner-eod-balance-report.component';
import { PaySprintDmtComponent } from './modules/service/pay-sprint-dmt/pay-sprint-dmt.component';
import { PaySprintCreditCardPaymentComponent } from './modules/service/paysprint-credit-card-payment/paysprint-credit-card-payment.component';
import { EasebuzzPaymentGatewayComponent } from './modules/Wallet/easebuzz-payment-gateway/easebuzz-payment-gateway.component';
import { EasebuzzPgResponseComponent } from './modules/Wallet/easebuzz-pg-response/easebuzz-pg-response.component';
import { PrivacyPolicyComponent } from './shared/components/privacy-policy/privacy-policy.component';
import { TermsConditionComponent } from './shared/components/terms-condition/terms-condition.component';
import { CommissionSetupComponent } from './modules/admin/commission-setup/commission-setup.component';
import { ImportPgCommSetupComponent } from './modules/admin/import-pg-comm-setup/import-pg-comm-setup.component';
import { AddManagersComponent } from './modules/admin/add-managers/add-managers.component';
import { InstantpayCreditCardPaymentComponent } from './modules/service/instantpay-credit-card-payment/instantpay-credit-card-payment.component';
import { ServiceBlockComponent } from './modules/admin/service-block/service-block.component';
import { TransactionSummaryReportComponent } from './modules/reports/transaction-summary-report/transaction-summary-report.component';
import { AggregatorBalanceComponent } from './modules/admin/aggregator-balance/aggregator-balance.component';
import { ChangePartnerParentComponent } from './modules/channels/change-partner-parent/change-partner-parent.component';
import { PartnerReportComponent } from './modules/reports/partner-report/partner-report.component';
import { RazorpayGetewayComponent } from './modules/Wallet/razorpay-gateway/razorpay-gateway.component';
import { RefundLogReportComponent } from './modules/reports/refund-log-report/refund-log-report.component';
import { PaymentGatewayTransactionComponent } from './modules/admin/payment-gateway-transaction/payment-gateway-transaction.component';
import { RpWalletToAccountComponent } from './modules/Wallet/rp-wallet-to-account/rp-wallet-to-account.component';
import { BranchxCreditCardPaymentComponent } from './modules/service/branchx-credit-card-payment/branchx-credit-card-payment.component';
import { PgCommissionSetupComponent } from './modules/admin/pg-commission-setup/pg-commission-setup.component';
import { UnlimitPaymentGatewayComponent } from './modules/Wallet/unlimit-payment-gateway/unlimit-payment-gateway.component';
import { BharatConnectComponent } from './modules/service/bharat-connect/bharat-connect.component';
import { MswipePaymentGatewayComponent } from './modules/Wallet/mswipe-payment-gateway/mswipe-payment-gateway.component';
import { ProcessMswipeTopupComponent } from './modules/admin/process-mswipe-topup/process-mswipe-topup.component';
import { CashfreePgComponent } from './modules/Wallet/cashfree-pg/cashfree-pg.component';
import { InstantpayPpiComponent } from './modules/service/instantpay-ppi/instantpay-ppi.component';
import { RunPaisaPaymentGatewayComponent } from './modules/Wallet/run-paisa-payment-gateway/run-paisa-payment-gateway.component';
import { GoPayFtPaymentGatewayComponent } from './modules/Wallet/go-pay-ft-payment-gateway/go-pay-ft-payment-gateway.component';
import { GoPayWalletToAccountComponent } from './modules/Wallet/go-pay-wallet-to-account/go-pay-wallet-to-account.component';
import { GoPayUtPaymentGatewayComponent } from './modules/Wallet/go-pay-ut-payment-gateway/go-pay-ut-payment-gateway.component';
import { InstantpayAepsComponent } from './modules/service/instantpay-aeps/instantpay-aeps.component';
import { DashboardReportComponent } from './modules/reports/dashboard-report/dashboard-report.component';
import { AutoPePaymentGatewayComponent } from './modules/Wallet/auto-pe-payment-gateway/auto-pe-payment-gateway.component';
import { TransferCcComponent } from './modules/transfer-cc/transfer-cc.component';
import { TransferCcCardListComponent } from './modules/admin/transfer-cc/transfer-cc-card-list/transfer-cc-card-list.component';
import { AutoPeLandingComponent } from './modules/pg/auto-pe-landing/auto-pe-landing.component';
import { UnlimitFtPaymentGatewayComponent } from './modules/Wallet/unlimit-ft-payment-gateway/unlimit-ft-payment-gateway.component';
import { PayUAbcPaymentGatewayComponent } from './modules/Wallet/pay-u-abc-payment-gateway/pay-u-abc-payment-gateway.component';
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

const routes: Routes = [
  {
    path: '', redirectTo: '/auth/login', pathMatch: 'full'
  },
  {
    path: 'login', redirectTo: '/auth/login', pathMatch: 'full'
  },
  {
    path: 'auth/login', redirectTo: '/auth/login', pathMatch: 'full'
  },
  { path: 'wallet/auto-pe-payment-gateway', component: AutoPeLandingComponent },
  {
    path: 'auth',
    loadChildren: () => import('./modules/auth/auth.module').then(m => m.AuthModule)
  },
  {
    path: '',
    component: WelcomepageComponent,
    children: [
      { path: 'home', canActivate: [AuthGuard], component: HomeComponent },
      { path: 'admin/user-list', canActivate: [AuthGuard], component: UserListComponent },
      { path: 'admin/active-deactive-service', canActivate: [AuthGuard], component: ActiveDeactiveServiceComponent },
      { path: 'admin/add-bulletin', canActivate: [AuthGuard], component: AddBulletinComponent },
      { path: 'admin/bank-topup-charge', canActivate: [AuthGuard], component: BankTopupChargeComponent },
      { path: 'admin/transaction-refund', canActivate: [AuthGuard], component: TransactionRefundComponent },
      { path: 'admin/commission-setup', canActivate: [AuthGuard], component: CommissionSetupComponent },
      { path: 'admin/add-managers', canActivate: [AuthGuard], component: AddManagersComponent },
      { path: 'admin/pg-charge-commission-setup', canActivate: [AuthGuard], component: ImportPgCommSetupComponent },
      { path: 'admin/retailer-service-block', canActivate: [AuthGuard], component: ServiceBlockComponent },
      { path: 'admin/aggregator-balance', canActivate: [AuthGuard], component: AggregatorBalanceComponent },
      { path: 'reports/ledger-report', canActivate: [AuthGuard], component: LedgerReportComponent },
      { path: 'reports/topup-report', canActivate: [AuthGuard], component: TopupReportComponent },
      { path: 'reports/transfer-report', canActivate: [AuthGuard], component: TransferReportComponent },
      { path: 'reports/transaction-report', canActivate: [AuthGuard], component: TransactionReportComponent },
      { path: 'reports/partner-commission-report', canActivate: [AuthGuard], component: PartnerCommissionReportComponent },
      { path: 'reports/vendor-wise-txn-report', canActivate: [AuthGuard], component: VendorWiseTxnReportComponent },
      { path: 'reports/partner-eod-report', canActivate: [AuthGuard], component: PartnerEodBalanceReportComponent },
      { path: 'reports/transaction-summary-report', canActivate: [AuthGuard], component: TransactionSummaryReportComponent },
      { path: 'reports/top-transaction-report', canActivate: [AuthGuard], component: TopupTransactionReportComponent },
      { path: 'reports/pg-wise-commission-report', canActivate: [AuthGuard], component: PgWiseCommissionReportComponent },
      { path: 'reports/commission-summary-report', canActivate: [AuthGuard], component: CommissionSummaryReportComponent },
      { path: 'reports/partner-report', canActivate: [AuthGuard], component: PartnerReportComponent },
      { path: 'reports/card-charge-report', canActivate: [AuthGuard], component: CardChargeReportComponent },
      { path: 'reports/dashboard-report', canActivate: [AuthGuard], component: DashboardReportComponent },
      { path: 'channels/account-verification', canActivate: [AuthGuard], component: AccountVerificationComponent },
      { path: 'channels/add-account', canActivate: [AuthGuard], component: AddAccountComponent },
      { path: 'channels/add-partner', canActivate: [AuthGuard], component: AddPartnerComponent },
      { path: 'channels/ekyc-verification', canActivate: [AuthGuard], component: EkycVerificationComponent },
      { path: 'channels/partner-freeze-limit', canActivate: [AuthGuard], component: PartnerFreezeLimitComponent },
      { path: 'channels/partner-verification', canActivate: [AuthGuard], component: PartnerVerificationComponent },
      { path: 'channels/service-commission', canActivate: [AuthGuard], component: ServiceCommissionComponent },
      { path: 'channels/add-document', canActivate: [AuthGuard], component: AddDocumentComponent },
      { path: 'channels/change-partner-parent', canActivate: [AuthGuard], component: ChangePartnerParentComponent },
      
      // {
      //   path: 'channels/my-agreement',
      //   component: MyAgreementComponent
      // },
      { path: 'wallet/new-topup-request', canActivate: [AuthGuard], component: NewTopupRequestComponent },
      { path: 'wallet/partner-topup', canActivate: [AuthGuard], component: PartnerTopupComponent },
      { path: 'wallet/topup-verification', canActivate: [AuthGuard], component: TopupVerificationComponent },
      { path: 'wallet/topup-withdrawal', canActivate: [AuthGuard], component: TopupWithdrawalComponent },
      { path: 'wallet/wallet-to-account-4', canActivate: [AuthGuard], component: WalletToAccountComponent },
      { path: 'wallet/payment-gateway', canActivate: [AuthGuard], component: EasebuzzPaymentGatewayComponent },
      { path: 'complaints/new-compliant', canActivate: [AuthGuard], component: NewComplaintComponent },
      { path: 'complaints/view-compliant', canActivate: [AuthGuard], component: ViewComplaintComponent },
      { path: 'service/aeps', canActivate: [AuthGuard], component: AepsComponent },
      { path: 'service/bbps', canActivate: [AuthGuard], component: BbpsComponent },
      { path: 'service/mobile-dth-recharge', canActivate: [AuthGuard], component: MobileDthRechargeComponent },
      { path: 'service/money-transfer', canActivate: [AuthGuard], component: PaySprintDmtComponent },
      { path: 'service/money-transfer-2',canActivate: [AuthGuard], component: MoneyTransferComponent },
      { path: 'service/credit-card', canActivate: [AuthGuard], component: PaySprintCreditCardPaymentComponent },
      { path: 'service/credit-card-2', canActivate: [AuthGuard], component: InstantpayCreditCardPaymentComponent },
      { path: 'service/credit-card-3', canActivate: [AuthGuard], component: BranchxCreditCardPaymentComponent },
      { path: 'user/user-profile', canActivate: [AuthGuard], component: UserProfileComponent },
      { path: 'reports/manual-refund-log-report', canActivate: [AuthGuard], component: RefundLogReportComponent },
      { path: 'reports/mdistributor-list-report', canActivate: [AuthGuard], component: MDistributorListReportComponent },
      { path: 'wallet/razorpay-gateway', canActivate: [AuthGuard], component: RazorpayGetewayComponent },
      { path: 'admin/payment-gateway-transaction', canActivate: [AuthGuard], component: PaymentGatewayTransactionComponent },
      { path: 'wallet/wallet-to-account2', canActivate: [AuthGuard], component: RpWalletToAccountComponent },
      { path: 'admin/pg-commission-setup', canActivate: [AuthGuard], component: PgCommissionSetupComponent },
      { path: 'wallet/unlimit-payment-gateway', canActivate: [AuthGuard], component: UnlimitPaymentGatewayComponent },
      { path: 'service/bharat-connect', canActivate: [AuthGuard], component: BharatConnectComponent },
      { path: 'wallet/mswipe-payment-gateway', canActivate: [AuthGuard], component: MswipePaymentGatewayComponent },
      { path: 'admin/topup-action/process-mswipe-topup', canActivate: [AuthGuard], component: ProcessMswipeTopupComponent },
      { path: 'wallet/cashfree-payment-gateway', canActivate: [AuthGuard], component: CashfreePgComponent },
      { path: 'service/money-transfer-3',canActivate: [AuthGuard], component: InstantpayPpiComponent },
      { path: 'wallet/runpaisa-payment-gateway', canActivate: [AuthGuard], component: RunPaisaPaymentGatewayComponent },
      { path: 'wallet/gopay-payment-gateway', canActivate: [AuthGuard], component: GoPayFtPaymentGatewayComponent },
      { path: 'wallet/wallet-to-account3', canActivate: [AuthGuard], component: GoPayWalletToAccountComponent },
      { path: 'wallet/gopay-ut-payment-gateway', canActivate: [AuthGuard], component: GoPayUtPaymentGatewayComponent },
      { path: 'wallet/nu2-payment-gateway', canActivate: [AuthGuard], component: AutoPePaymentGatewayComponent },
    //   { path: 'dashboard/partner-dashboard', canActivate: [AuthGuard], component: PartnerDashboardComponent},
    //   { path: 'dashboard/distributor-dashboard', canActivate: [AuthGuard], component: DistributorDashboardComponent}
    { path: 'wallet/transfer-cc', canActivate: [AuthGuard], component: TransferCcComponent },
    { path: 'admin/transfer-cc/credit-card', canActivate: [AuthGuard], component: TransferCcCardListComponent },
    { path: 'wallet/unlimit-ft-payment-gateway', canActivate: [AuthGuard], component: UnlimitFtPaymentGatewayComponent },
    { path: 'utility/payu1-payment-gateway', canActivate: [AuthGuard], component: PayUAbcPaymentGatewayComponent },
    { path: 'service/instantpay-aeps',canActivate: [AuthGuard], component: InstantpayAepsComponent },
    { path: 'utility/payu2-payment-gateway', canActivate: [AuthGuard], component: PayUPgComponent },
    { path: 'reports/digi-seva-report', canActivate: [AuthGuard], component: DigiSevaPgReportComponent },
    { path: 'wallet/wallet-to-account', canActivate: [AuthGuard], component: InstantPayWalletToAccountComponent },
    { path: 'wallet/dmt-wallet-to-account', canActivate: [AuthGuard], component: DmtWalletToAccountComponent },
    { path: 'wallet/cashfree-ft-payment-gateway', canActivate: [AuthGuard], component: CashfreeFtPgComponent },
    { path: 'admin/transfer-cc/upload-tcc-details', canActivate: [AuthGuard], component: UploadTransferCcComponent },
    { path: 'admin/transfer-cc/enroll-users', canActivate: [AuthGuard], component: TransferCcEnrollUserListComponent },
    { path: 'admin/configuration/transaction-limit-config', canActivate: [AuthGuard], component: TransactionLimitConfigComponent },
    { path: 'admin/transfer-cc/accounts', canActivate: [AuthGuard], component: TransferCcAccountListComponent },
    { path: 'admin/configuration/dmt-commission-configuration', canActivate: [AuthGuard], component: DmtCommissionConfigurationComponent },
    { path: 'admin/configuration/dmt-wat-setting', canActivate: [AuthGuard], component: DmtWatSettingComponent },
    { path: 'wallet/payment-gateway-om1', canActivate: [AuthGuard], component: OpenMoneyFtPgComponent }
    ]
  },
  {
    path: 'payment-gateway-response',
    component: EasebuzzPgResponseComponent
  },
  {
    path: 'unauthorized',
    component: NotAuthorizeComponent
  }, {
    path: 'privacy-policy',
    component: PrivacyPolicyComponent
  }, {
    path: 'terms-&-Conditions',
    component: TermsConditionComponent
  },
  //Wrong route
  { path: '**', component: NotFoundComponent },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, {
    onSameUrlNavigation: 'reload', scrollPositionRestoration: 'enabled',
    anchorScrolling: 'enabled', scrollOffset: [0, 64],
  })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
