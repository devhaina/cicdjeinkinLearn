import { Component, TemplateRef, ViewChild } from '@angular/core';
import { RazorpayGatewayService } from '../../../core/services/razorpay-gateway/razorpay-gateway.service';
import { ToastrService } from 'ngx-toastr';
import { WindowRefService } from 'src/app/core/services/window-ref/window-ref.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { environment } from 'src/environments/environment';
import { CommonService } from 'src/app/core/services/common.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DomSanitizer } from '@angular/platform-browser';
import { CommissionSetUpService } from 'src/app/core/services/commission-setup.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { PgAgreementComponent } from '../../channels/pg-agreement/pg-agreement.component';
import printJS from 'print-js';
import { PgCommissionChargeModalComponent } from '../pg-commission-charge-modal/pg-commission-charge-modal.component';
import { PgCommissionSetupService } from 'src/app/core/services/pg-commission-setup/pg-commission-setup.service';

@Component({
  selector: 'app-razorpay-gateway',
  templateUrl: './razorpay-gateway.component.html',
  styleUrls: ['./razorpay-gateway.component.css']
})
export class RazorpayGetewayComponent {
  form: FormGroup;
  currentUser: any;
  submitted: boolean = false;
  amountInWords: any = '';
  pgResponse: any;
  @ViewChild("template") modalContent: TemplateRef<any>;
  srcUrl: any;
  chargeAmt: any = '';
  partnerDetail: any;
  regexnumber = environment.regex.numberOnly;
  initiateGatewayResponse: any;
  txnFinalResponse:any;
  chargeData: any;

  constructor(
    private toastr: ToastrService,
    private razorpayGatewayService: RazorpayGatewayService,
    private winRef: WindowRefService,
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private modal: NgbModal,
    public sanitizer: DomSanitizer,
    private commSetup: CommissionSetUpService,
    private partnerService: PartnerService,
    private commissionService: PgCommissionSetupService
  ) {

  }

  get f() {
    return this.form.controls;
  }
  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');

    this.form = this.formBuilder.group({
      name: ['', [Validators.required, Validators.pattern(environment.regex.textOnly), Validators.minLength(3)]],
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      email: ['', [Validators.required, Validators.pattern(environment.regex.email)]],
      amount: ['', [Validators.required, Validators.pattern(environment.regex.numberOnly)]],
      remarks: ['', [Validators.required]],
    });
    this.resetForm();
    this.getUser();
    this.getPgCharges();
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  numberToWords(event: any) {
    this.amountInWords = this.commonService.numberToWords(event);
  }

  resetForm() {
    this.form.reset();
    this.f['mobile'].setValue(this.currentUser.mobile);
    this.f['mobile'].disable();
    this.f['email'].setValue(this.currentUser.email);
    this.f['email'].disable();
    this.submitted = false;
    this.amountInWords = '';
    this.chargeAmt = '';
  }

  close() {
    this.modal.dismissAll();
  }

  PrintDiv(elementId: any) {
    printJS({ printable: elementId, type: 'html', base64: false, targetStyles: ['*'] });
  }
  getServiceSetupChargeComm() {
    this.chargeAmt = 0;
    var pattern = new RegExp(this.regexnumber);
    if (!pattern.test(this.f['amount'].value)) {
      this.toastr.warning("Invalid Amount");
      return false;
    }

    this.chargeAmt = this.f['amount'].value == '' ? '' : this.chargeAmt;
    if (this.f['amount'].value == '') {
      return false;
    }
    // if (this.f['amount'].value < 100) {
    //   this.chargeAmt = '';
    //   this.toastr.warning('Minimum amount should be Rs. 100');
    //   return false;
    // }

    // if (this.f['amount'].value > 200000) {
    //   this.toastr.warning('Maximum amount should be Rs. 2,00,000');
    //   return false;
    // }

    if(this.chargeData===null || this.chargeData.length===0){
      this.chargeAmt = '';
      this.toastr.warning('Charge is not configured for payment gateway, please contact with admin support.');
      return false;
    }

    this.submitted = true;
    // const payload = {
    //   "partnerId": this.currentUser.userId,
    //   "serviceId": environment.ServiceIds.pgServiceId,
    //   "serviceGroup": 'PG',
    //   "txnAmount": this.f['amount'].value
    // }
    // return this.commSetup.getServiceSetupChargeComm(payload).subscribe((res: any) => {
    //   this.submitted = false;
    //   if (res && res.length > 0) {
    //     this.chargeAmt = res[0].chargeType == 'P' ? res[0].charge1 * this.f['amount'].value : res[0].charge1;
    //   } else {
    //     this.chargeAmt = '';
    //     this.toastr.warning('Charge is not configured for payment gateway, please contact with admin support.');
    //   }
    // })
  }
  getUser() {
    this.partnerService.getPartnerDetail(this.currentUser.userCode).subscribe((result: any) => {
      if (result && result.length > 0) {
        this.partnerDetail = result[0];
        if (this.partnerDetail.pgAgreementDate == null) {
          const modalReference = this.modal.open(PgAgreementComponent, { backdrop: 'static', size: 'xl', keyboard: false, centered: true });
          const modalInstance: PgAgreementComponent = modalReference.componentInstance;
          modalInstance.partnerDetail = this.partnerDetail;
        }
      }
      else {
        this.toastr.warning('Invalid UserCode or Not Found.');
      }
    })
  }

  initiatePaymentGateway() {
   
    this.submitted = true;
    if (this.form.invalid) {
      return false;
    }
    // if (this.f['amount'].value < 100) {
    //   this.toastr.warning('Minimum amount should be Rs. 100');
    //   return false;
    // }

    // if (this.f['amount'].value > 200000) {
    //   this.toastr.warning('Maximum amount should be Rs. 2,00,000');
    //   return false;
    // }

    if(this.chargeData===null || this.chargeData.length===0){
      this.chargeAmt = '';
      this.toastr.warning('Charge is not configured for payment gateway, please contact with admin support.');
      return false;
    }

    // if (this.chargeAmt <= 0) {
    //   this.toastr.warning('Invalid charge amount or charge not set.');
    //   return false;
    // }
    const payload = {
      "partnerId": this.currentUser.userId,
      "amount": this.f['amount'].value,
      "charge": this.chargeAmt,
      "firstName": this.f['name'].value.replace(/\s/g, ""),
      "mobile": this.f['mobile'].value,
      "email": this.f['email'].value,
      "txnId": "",
      "sUrl": "",
      "ramarks": this.f['remarks'].value
    }
    this.razorpayGatewayService.initiateRazorpayGateway(payload).subscribe((response: any) => {
      if (response && response.orderId) {
        this.resetForm();
        this.initiateGatewayResponse = response;
        this.payWithRazor(parseInt(response.amount), response.orderId);
      } else {
        this.toastr.warning("Please try again later!");
      }
    })
  }

  createOrder(amount: string) {
    this.razorpayGatewayService.createOrder(parseInt(amount), this.currentUser.userId).subscribe((response: any) => {
      if (response) {
        this.payWithRazor(parseInt(amount), response.orderId);
      } else {
        this.toastr.warning("Please try again later!");
      }
    });
  }

  payWithRazor(amount: number, order: string) {
    try {
      const options: any = {
        key: 'rzp_live_POjCeKpBf38Rwp', // your razorpay key
        amount: amount * 100, // amount should be in paise format
        currency: 'INR',
        name: '', // company name 
        description: '',  // product description
        image: '', // company logo or product image
        order_id: order, // order_id generated from .NET
        modal: {
          // We should prevent closing of the form when esc key is pressed.
          escape: false,
        },
        notes: {
          // include notes if any
        },
        theme: {
          color: '#0c238a'
        }
      };
      options.handler = ((response: any, error: any) => {
        options.response = response;
        this.pgResponse = response;
        console.log(response);
        // call your backend api to verify payment signature & capture transaction. 
        //post confirmation you may do your logic.
        //In our case we add coin of same proportion to User. Confirmation is done in this step itself.
        this.updatePGTransaction(response.razorpay_order_id, response.razorpay_payment_id, response.razorpay_signature, parseInt(this.currentUser.userId));
      });
      options.modal.ondismiss = (() => {
        // handle the case when user closes the form while transaction is in progress
        this.toastr.error('Transaction cancelled.');
      });
      //invoke the JS library. This service implemeted above was dependecy injected
      const rzp = new this.winRef.nativeWindow.Razorpay(options);
      rzp.open();
    }
    catch (e: any) {
      this.toastr.error("Something went wrong");
    }
  }

  updatePGTransaction(order: string, payment: string, signature: string, user: number) {
    try {

      var payload = {
        topupId: this.initiateGatewayResponse.topupId,
        amount: this.initiateGatewayResponse.amount,
        paymentId: payment,
        orderId: order,
        signature: signature
      }

      this.razorpayGatewayService.updatePGTransaction(payload).subscribe((response: any) => {
        if (response.status) {
          this.toastr.success(response.message);
        } else {
          this.toastr.error(response.message);
        }
        this.txnFinalResponse = response;
        this.modal.open(this.modalContent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });

      })
    }
    catch (e: any) {
      this.toastr.error("Something went wrong");
    }
  }

  openChargeDialog(){
    const modalRef = this.modal.open(PgCommissionChargeModalComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
          const modalInstance: PgCommissionChargeModalComponent = modalRef.componentInstance;
          modalInstance.serviceId = environment.ServiceIds.rzppgServiceId;
          modalInstance.chargeData=this.chargeData;
  }

  getPgCharges() {

    let payload = {
      userId: this.currentUser.userId,
      serviceId: environment.ServiceIds.rzppgServiceId
    };

    this.commissionService.getPGLabCommissionForChart(payload).subscribe((result: any) => {
      if (result.status) {
        this.chargeData = result.data;
      } else {
        this.toastr.error(result.message)
      }
    });
  }

}
