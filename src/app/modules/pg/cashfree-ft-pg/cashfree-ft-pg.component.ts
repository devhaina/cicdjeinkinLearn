import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CashfreePgService } from 'src/app/core/services/cashfree-pg/cashfree-pg.service';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { PgCommissionSetupService } from 'src/app/core/services/pg-commission-setup/pg-commission-setup.service';
import { environment } from 'src/environments/environment';
import { PgAgreementComponent } from '../../channels/pg-agreement/pg-agreement.component';
import { PgCommissionChargeModalComponent } from '../../Wallet/pg-commission-charge-modal/pg-commission-charge-modal.component';
import printJS from 'print-js';

@Component({
  selector: 'app-cashfree-ft-pg',
  templateUrl: './cashfree-ft-pg.component.html',
  styleUrls: ['./cashfree-ft-pg.component.css']
})
export class CashfreeFtPgComponent {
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
  txnFinalResponse: any;
  chargeData: any;

  constructor(
    private toastr: ToastrService,
    private cashfreePgService: CashfreePgService,
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private modal: NgbModal,
    public sanitizer: DomSanitizer,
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

    if (this.chargeData === null || this.chargeData.length === 0) {
      this.chargeAmt = '';
      this.toastr.warning('Charge is not configured for payment gateway, please contact with admin support.');
      return false;
    }
    this.submitted = true;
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

    if (this.chargeData === null || this.chargeData.length === 0) {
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
    this.cashfreePgService.initiateFtPayment(payload).subscribe((response: any) => {
      if (response && response.data) {
        this.resetForm();
        window.location.href = response.data.checkoutUrl;
      } else {
        this.toastr.warning("Please try again later!");
      }
    })
  }

  launchCashfreeCheckout(sessionId: string) {
  const cashfree = new (window as any).Cashfree(sessionId);
  cashfree.redirect();
}


  openChargeDialog() {
    const modalRef = this.modal.open(PgCommissionChargeModalComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    const modalInstance: PgCommissionChargeModalComponent = modalRef.componentInstance;
    modalInstance.serviceId = environment.ServiceIds.cashfreeFtPgServiceId;
    modalInstance.chargeData = this.chargeData;
  }

  getPgCharges() {

    let payload = {
      userId: this.currentUser.userId,
      serviceId: environment.ServiceIds.cashfreeFtPgServiceId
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
