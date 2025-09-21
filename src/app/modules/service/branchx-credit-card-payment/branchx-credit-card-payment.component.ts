import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { ServiceModel, serviceProp } from 'src/app/core/models/servicemodel';
import { CommonService } from 'src/app/core/services/common.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { CreditCardReceiptComponent } from 'src/app/shared/reports/credit-card-receipt/credit-card-receipt.component';
import { environment } from 'src/environments/environment';
import { TxnHistoryComponent } from '../dmt-txn-history/txn-history.component';
import { CommissionSetUpService } from 'src/app/core/services/commission-setup.service';

@Component({
  selector: 'app-branchx-credit-card-payment',
  templateUrl: './branchx-credit-card-payment.component.html',
  styleUrls: ['./branchx-credit-card-payment.component.css']
})
export class BranchxCreditCardPaymentComponent {
  form: FormGroup;
  formtxn: FormGroup;
  submitted: boolean = false;
  submittedsave: boolean = false;
  counter: number;
  otpText: string;
  @ViewChild("template") modalContent: TemplateRef<any>;
  isDisabled: boolean;
  chargeAmt: any = '';
  amountInWords: any = '';
  currentUser: any;
  serviceGroup: any = 'CREDITCARD';
  regexnumber = environment.regex.numberOnly;
  tranId: any;
  masterData = { id: 0, status: 'A', listfor: 0 };
  bankList: any;

  constructor(private formBuilder: FormBuilder,
    private commonSrvc: CommonService,
    private transactionsService: TransactionsService,
    private toastr: ToastrService,
    private modal: NgbModal,
    private commSetup: CommissionSetUpService
  ) {

  }

  get f() {
    return this.form.controls;
  }
  get fs() {
    return this.formtxn.controls;
  }

  ngOnInit() {
    this.getMasterBank();
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');

    this.form = this.formBuilder.group({
      cardholdername: ['', [Validators.required, Validators.pattern(environment.regex.textOnly), Validators.minLength(3)]],
      cardnumber: ['', [Validators.required, Validators.maxLength(19), Validators.minLength(19)]],
      amount: ['', [Validators.required, Validators.pattern(environment.regex.numberOnly)]],
      // mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      network: ['', [Validators.required]],
      ifsc: ['', [Validators.required]],
    });
    this.formtxn = this.formBuilder.group({
      otp: ['', [Validators.required, Validators.maxLength(6)]]
    });
  }

  getMasterBank() {
    this.masterData.listfor = 15;
    this.commonSrvc.getMasterData(this.masterData).subscribe((result: any) => {
      if (result) {
        this.bankList = result;
      }
    })
  }

  numberOnly(event: any): boolean {
    return this.commonSrvc.numberOnly(event);
  }
  startCountdown(seconds: number) {
    this.counter = seconds;
    this.otpText = '';
    const interval = setInterval(() => {
      this.counter--;

      if (this.counter == 0) {
        clearInterval(interval);
        this.otpText = "Resend OTP";
      }
    }, 1000);
  }
  addSpaceafterFourDigit(event: any) {
    var val = event.target.value;
    var newval = '';
    val = val.replace(/\s/g, '');
    for (var i = 0; i < val.length; i++) {
      if (i % 4 == 0 && i > 0) newval = newval.concat(' ');
      newval = newval.concat(val[i]);
    }
    this.f['cardnumber'].setValue(newval);
  }
  getCardType() {
    this.f['network'].setValue(this.commonSrvc.getCardType(this.f['cardnumber'].value));
  }


  submit() {
    this.submitted = true;
    if (this.form.invalid) {
      return false;
    }
    if (this.chargeAmt == '') {
      this.toastr.warning('Charge is not configured for credit card, please contact with support team.');
      return false;
    }

    let bankName = this.bankList.filter((x: any) => x.ifsc === this.f['ifsc'].value)[0].bankName;

    this.submittedsave = true;
    var ServiceProp = new serviceProp();
    var model = new ServiceModel();
    ServiceProp.serviceId = environment.ServiceIds.branchxCCServiceId;
    ServiceProp.agencyId = 15;
    ServiceProp.transType = 'D';
    ServiceProp.transDesc = '';
    ServiceProp.transAmt = this.f['amount'].value;
    ServiceProp.transfees = this.chargeAmt;
    ServiceProp.status = 'P';
    ServiceProp.udf1 = this.currentUser.mobile;
    ServiceProp.udf2 = this.f['cardnumber'].value.replace(/\s/g, "");
    ServiceProp.udf3 = 'IMPS/' + bankName + '/' + this.f['ifsc'].value;
    ServiceProp.udf4 = this.f['cardholdername'].value;
    ServiceProp.udf5 = this.f['cardholdername'].value;
    ServiceProp.udf6 = this.currentUser.email;
    ServiceProp.udf7 = "Bill Payment";
    ServiceProp.udf8 = this.tranId;
    ServiceProp.transVia = 'W';
    const payload = model.getTransactionpayload(ServiceProp);
    this.isDisabled = true;
    this.transactionsService.newTransaction(payload).subscribe({
      next: (response: any) => {
        this.submittedsave = false;
        setTimeout(() => {
          this.isDisabled = false;
        }, 5000);
        this.close();
        this.openCreditCardReceipt(response);
      }, error: error => {
        this.isDisabled = false;
      }
    })
  }

  openCreditCardReceipt(data: any) {
    this.clearForm();
    const modalRef = this.modal.open(CreditCardReceiptComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    const modalInstance: CreditCardReceiptComponent = modalRef.componentInstance;
    modalInstance.dataList = data[0];
    modalInstance.headerText = 'Credit Card Bill Payment Receipt';
    modalInstance.isCheckStatus = true;
  }

  clearForm() {
    this.submitted = false;
    this.submittedsave = false;
    this.amountInWords = '';
    this.chargeAmt = '';
    this.form.reset();
  }

  close() {
    this.modal.dismissAll();
  }
  openTxnHistoryModel() {
    const modalRef = this.modal.open(TxnHistoryComponent, { backdrop: 'static', size: 'xl', keyboard: false, centered: true });
    const modalInstance: TxnHistoryComponent = modalRef.componentInstance;
    modalInstance.serviceId = environment.ServiceIds.branchxCCServiceId;
    modalInstance.headerText = 'Credit Card';
  }

  getServiceSetupChargeComm() {
    this.chargeAmt = 0;
    this.submitted = true;
    var pattern = new RegExp(this.regexnumber);
    if (!pattern.test(this.f['amount'].value)) {
      this.toastr.warning("Invalid Amount");
      return false;
    }
    this.chargeAmt = this.f['amount'].value == '' ? '' : this.chargeAmt;
    if (this.f['amount'].value == '') {
      return false;
    }
    if (this.f['amount'].value < 100) {
      this.chargeAmt = '';
      this.toastr.warning('Minimum amount should be Rs. 100');
      return false;
    }
    const payload = {
      "partnerId": this.currentUser.userId,
      "serviceId": environment.ServiceIds.paysprintCCServiceId,
      "serviceGroup": this.serviceGroup,
      "txnAmount": this.f['amount'].value
    }
    return this.commSetup.getServiceSetupChargeComm(payload).subscribe((res: any) => {
      this.submitted = false;
      if (res && res.length > 0) {
        this.chargeAmt = res[0].chargeType == 'P' ? res[0].charge1 * this.f['amount'].value : res[0].charge1;
      } else {
        this.toastr.warning('Charge is not configured for credit card, please contact with support team.');
        this.chargeAmt = '';
      }
    })
  }

  numberToWords(event: any) {
    this.amountInWords = this.commonSrvc.numberToWords(event);
  }
}