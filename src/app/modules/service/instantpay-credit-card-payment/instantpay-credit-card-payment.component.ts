import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { ServiceModel, serviceProp } from 'src/app/core/models/servicemodel';
import { CommonService } from 'src/app/core/services/common.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { CreditCardReceiptComponent } from 'src/app/shared/reports/credit-card-receipt/credit-card-receipt.component';
import { environment } from 'src/environments/environment';
import { TxnHistoryComponent } from '../dmt-txn-history/txn-history.component';
import { CommissionSetUpService } from 'src/app/core/services/commission-setup.service';
import { MessageService } from 'src/app/core/services/message.service';

@Component({
  selector: 'app-instantpay-credit-card-payment',
  templateUrl: './instantpay-credit-card-payment.component.html',
  styleUrls: ['./instantpay-credit-card-payment.component.css']
})
export class InstantpayCreditCardPaymentComponent {
  form:FormGroup;
  formtxn:FormGroup;
  submitted:boolean = false;
  submittedsave:boolean = false;
  counter: number;
  otpText: string;
  isDisabled: boolean;
  chargeAmt: any ='';
  amountInWords: any ='';
  currentUser: any;
  outletId: any;
  serviceGroup = 'CREDITCARD';
  regexnumber = environment.regex.numberOnly;
  constructor(private formBuilder: FormBuilder,
    private commonSrvc: CommonService,
    private transactionsService: TransactionsService,
    private toastr: ToastrService,
    private modal: NgbModal,
    private commSetup:CommissionSetUpService,
    private msg: MessageService
  ){

  }

  get f() {
    return this.form.controls;
  }

  ngOnInit(){
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');

    this.form = this.formBuilder.group({
      cardholdername: ['', [Validators.required, Validators.pattern(environment.regex.textOnly), Validators.minLength(3)]],
      cardnumber: ['', [Validators.required, Validators.maxLength(19),Validators.minLength(19)]],
      amount: ['', [Validators.required,Validators.pattern(environment.regex.numberOnly)]],
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      remarks: [''],
    });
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
  addSpaceafterFourDigit(event:any){
    var val = event.target.value;
    var newval = '';
    val = val.replace(/\s/g, '');
    for(var i=0; i < val.length; i++) {
        if(i%4 == 0 && i > 0) newval = newval.concat(' ');
        newval = newval.concat(val[i]);
    }
    this.f['cardnumber'].setValue(newval);
  }

  confirm(){
    this.submitted = true;
    if (this.form.invalid) {
      return false;
    }
    if(this.f['amount'].value < 100){
      this.toastr.warning('Minimum amount should be Rs. 100');
      return false;
    }

    if(this.chargeAmt == ''){
      this.toastr.warning('Charge is not configured for credit card, please contact with support team.');
      return false;
    }
    this.msg.showMessage('Warning', {
      body: 'are you sure to bill payment?- Card Number: '
      +`${this.f['cardnumber'].value.replace(/\s/g, "")}` +', amount: '+`${this.f['amount'].value }`,
      callback: this.submit,
      caller: this,
      isConfirmation: true,
      btnText: 'Yes',
      cancelBtnText: 'No',
      IsCancel: false
    });
  }

  submit(modelRef: NgbModalRef,Caller: InstantpayCreditCardPaymentComponent) {
    Caller.submitted = true;
    if (Caller.form.invalid) {
      return false;
    }
    if(Caller.f['amount'].value < 100 || Caller.f['amount'].value > 200000){
      Caller.toastr.warning('Transaction amount should be Rs. 100 to 200000');
      return false;
    }

    if(Caller.chargeAmt == ''){
      Caller.toastr.warning('Charge is not configured for credit card, please contact with support team.');
      return false;
    }
    
    Caller.submittedsave = true;
    var ServiceProp = new serviceProp();
    var model = new ServiceModel();
    ServiceProp.serviceId = environment.ServiceIds.instantpayCCServiceId;
    ServiceProp.agencyId = 0;
    ServiceProp.transType = 'D';
    ServiceProp.transDesc = '';
    ServiceProp.transAmt = Caller.f['amount'].value;
    ServiceProp.transfees = Caller.chargeAmt;
    ServiceProp.status = 'P';
    ServiceProp.udf1 = Caller.f['mobile'].value;
    ServiceProp.udf2 = Caller.f['cardnumber'].value.replace(/\s/g, "");
    ServiceProp.udf3 = '';
    ServiceProp.udf4 = Caller.f['cardholdername'].value;
    ServiceProp.udf5 = Caller.currentUser.userName;
    ServiceProp.udf6 = 'CC';
    ServiceProp.udf7 = Caller.f['remarks'].value;
    ServiceProp.udf8 = Caller.outletId || '422388';
    ServiceProp.transVia = 'W';
    const payload = model.getTransactionpayload(ServiceProp);
    Caller.isDisabled = true;
    Caller.transactionsService.newTransaction(payload).subscribe({
      next: (response: any) => {
        Caller.submittedsave = false;
          setTimeout(() => {
            Caller.isDisabled = false;
          }, 5000);
          Caller.close();
          Caller.openCreditCardReceipt(response);
      }, error: error => {
        Caller.isDisabled = false;
      }
    })
  }

  openCreditCardReceipt(data: any) {
    this.clearForm();
    const modalRef = this.modal.open(CreditCardReceiptComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    const modalInstance: CreditCardReceiptComponent = modalRef.componentInstance;
    modalInstance.dataList = data[0];
    modalInstance.headerText = 'Credit Card Bill Payment-2 Receipt';
  }

  clearForm(){
    this.submitted = false;
    this.submittedsave = false;
    this.amountInWords = '';
    this.chargeAmt = '';
    this.form.reset();
  }

  close() {
    this.modal.dismissAll();
  }
  openTxnHistoryModel(){
    const modalRef = this.modal.open(TxnHistoryComponent, { backdrop: 'static', size: 'xl', keyboard: false, centered: true });
    const modalInstance: TxnHistoryComponent = modalRef.componentInstance;
    modalInstance.serviceId = environment.ServiceIds.instantpayCCServiceId;
    modalInstance.headerText = 'Credit Card-2';
  }

  getServiceSetupChargeComm(){  
    this.submitted = true;
    this.chargeAmt = 0;     
    var pattern = new RegExp(this.regexnumber);
    if(!pattern.test(this.f['amount'].value)){
      this.toastr.warning("Invalid Amount");
      return false;
    }
    this.chargeAmt = this.f['amount'].value == '' ? '' : this.chargeAmt;
    if(this.f['amount'].value == ''){
      return false;
    }
    if(this.f['amount'].value < 100){
      this.chargeAmt = '';
      this.toastr.warning('Minimum amount should be Rs. 100');
      return false;
    }
    const payload ={
      "partnerId": this.currentUser.userId,
      "serviceId": environment.ServiceIds.instantpayCCServiceId,
      "serviceGroup": this.serviceGroup,
      "txnAmount": this.f['amount'].value
    } 
      return this.commSetup.getServiceSetupChargeComm(payload).subscribe((res:any)=>{
        this.submitted = false;
          if(res && res.length>0){
            this.chargeAmt = res[0].chargeType == 'P'? res[0].charge1 * this.f['amount'].value : res[0].charge1;
          }else{
            this.toastr.warning('Charge is not configured for credit card, please contact with support team.');
            this.chargeAmt = '';
          }
      })
  }

  numberToWords(event: any) {
    this.amountInWords = this.commonSrvc.numberToWords(event);
  }

}
