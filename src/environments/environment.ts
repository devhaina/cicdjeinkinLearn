// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.
// This environment file is not used in production env. for devops

import { Base } from "crypto-ts/src/lib/Base";

export const environment = {
  timeStamp: '21.6.28.59',
  production: true,
  biometricDeviceEnv: 'P',
  title: 'DigiSeva-Bill Payment',
  cookiesExpiredMonth: 6,
  Setting: {
    dateFormat: 'dd/MM/yyyy',
    dateTimeFormat: 'dd/MM/yyyy hh:mm:ss',
    dateTimeFormat1: 'MM/dd/yyyy HH:mm:ss',
    dateTimeFormat2: 'dd/MM/yyyy hh:mm:ss a',
    dateTimeFormatNoSeconds: 'dd/MM/yyyy hh:mm a',
    dateFormatInNotes: 'E, d MMM yyyy h:mm a',
    dateTimeFormat24: true,
    // BaseAPIUrl: 'https://localhost:7154/api',
    // BaseAPIUrl: 'https://uatpayment.viabledigiseva.com/api/api',
    BaseAPIUrl: 'https://api.viabledigiseva.com/api',
    TimeoutTimer: 60 * 20,
    NoActionTimeout: 10 * 1000,
    // BaseUrl:'http://localhost:4200'
    BaseUrl: 'https://payment.viabledigiseva.com'
  },
  ServiceIds: {
    dmt1ServiceId: 10,
    dmt2ServiceId: 18,
    dmt3ServiceId: 28,
    aeps1ServiceId: 11,
    aeps2ServiceId:19,
    wallettoacServiceId:12,
    rpwallettoacServiceId:23,
    intsantPayWTCServiceId:40,
    paysprintCCServiceId:13,
    pgServiceId:15,
    subexAccVerServiceId:16,
    instantpayCCServiceId:17,
    instantpayBBPSServiceId:14,
    bhartConnectBBPSServiceId:37,
    bhartConnectBBPSAgencyId:27,
    aeps1AgencyId:3,
    aeps2AgencyId:11,
    branchxCCServiceId:24,
    rzppgServiceId:21,
    unlimitpgServiceId:25,
    mswipePgServiceId:26,
    cashfreePgServiceId:27,
    runPaisaPgServiceId:32,
    goPayFtPgServiceId:29,
    goPaywallettoacServiceId:30,
    goPayUtPgServiceId:31,
    autoPePgServiceId:33,
    unlimitFtpgServiceId:36,
    payU1PgServiceId:38,
    payU2PgServiceId:39,
    cashfreeFtPgServiceId:41,
    openMoneyFtPgServiceId:42
  },
  socialLinks: {
    linkedIn: '',
    instagram: '',
    facebook: '',
    twitter: '',
  },
  regex: {
    numberAndDecimalOnly:/^(0|[1-9]\d*)(\.\d+)?$/,
    numberOnly:/^-?(0|[1-9]\d*)?$/,
    textOnly: '^[a-zA-Z ]*$',
    adhar: '^[2-9]{1}[0-9]{3}\\s[0-9]{4}\\s[0-9]{4}$',
    pan: '^([a-zA-Z]){5}([0-9]){4}([a-zA-Z]){1}?$',
    gstno: '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$',
    accountNumber: '^[0-9]{9,18}$',
    ifsc: "^[a-zA-Z]{4}0[a-zA-Z0-9]{6}$",
    phone: '^[6-9][0-9]{9}$',
    password: '^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$',
    email: /([-!#-*+/-9=?A-Z^-~]+(\.[-!#-*+/-9=?A-Z^-~]+)*|([]!#-[^-~ \t]|(\\[\t -~]))+)@[0-9A-Za-z]([0-9A-Za-z-]{0,61}[0-9A-Za-z])?(\.[0-9A-Za-z]([0-9A-Za-z-]{0,61}[0-9A-Za-z])?)+/,
    VisaRgExp: /^(?:4[0-9]{12}(?:[0-9]{3})?)$/,
    MasterRgExp: /^(?:5[1-5][0-9]{14})$/,
    AmExpRgExp: /^(?:3[47][0-9]{13})$/,
    DiscoverExp: /^(?:6(?:011|5[0-9][0-9])[0-9]{12})$/,
    DinerRgExp: /^(?:3(?:0[0-5]|[68][0-9])[0-9]{11})$/,
    BlancheExp: /^(?:(?:2131|1800|35\d{3})\d{11})$/,
  }
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
