import { Component, TemplateRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { environment } from 'src/environments/environment';
import { CommonService } from 'src/app/core/services/common.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DomSanitizer } from '@angular/platform-browser';
import { PartnerService } from 'src/app/core/services/partner.service';
import { PgAgreementComponent } from '../../channels/pg-agreement/pg-agreement.component';
import printJS from 'print-js';
import { PgCommissionChargeModalComponent } from '../pg-commission-charge-modal/pg-commission-charge-modal.component';
import { PgCommissionSetupService } from 'src/app/core/services/pg-commission-setup/pg-commission-setup.service';
import { AutoPePgService } from 'src/app/core/services/auto-pe/auto-pe-pg.service';

@Component({
  selector: 'app-auto-pe-payment-gateway',
  templateUrl: './auto-pe-payment-gateway.component.html',
  styleUrls: ['./auto-pe-payment-gateway.component.css']
})
export class AutoPePaymentGatewayComponent {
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
  selectedAmount: any;

  constructor(
    private toastr: ToastrService,
    private autoPePgService: AutoPePgService,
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

    // if (this.f['amount'].value > 43001) {
    //   this.toastr.warning('Amount should be less than 43,001');
    //   // this.selectedAmount = 0;
    //   // this.modal.open(this.modalContent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    // }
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

    if (this.chargeData === null || this.chargeData.length === 0) {
      this.chargeAmt = '';
      this.toastr.warning('Charge is not configured for payment gateway, please contact with admin support.');
      return false;
    }
    this.submitted = true;
  }

  bindAmount() {
    this.f['amount'].setValue(this.selectedAmount);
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

    //  if (this.f['amount'].value > 43001) {
    //   this.toastr.warning('Amount should be less than 43,001');
    //   return false;
    // }

    if (this.chargeData === null || this.chargeData.length === 0) {
      this.chargeAmt = '';
      this.toastr.warning('Charge is not configured for payment gateway, please contact with admin support.');
      return false;
    }

    const payload = {
      "partnerId": this.currentUser.userId,
      "amount": this.f['amount'].value,
      "charge": this.chargeAmt,
      "firstName": this.f['name'].value.replace(/\s/g, ""),
      "mobile": this.f['mobile'].value,
      "email": this.f['email'].value,
      "txnId": "",
      "sUrl": "",
      "ramarks": this.f['remarks'].value,
      "redirectUri": 'https://payment.viabledigiseva.com/wallet/nu2-payment-gateway'
    }
    this.autoPePgService.initiatePayment(payload).subscribe((response: any) => {
      if (response.order_status === "ACTIVE") {
        this.resetForm();
        window.location.href = response.payment_link;
      } else {
        this.toastr.warning('Somting went wrong. Please try again.');
      }
    })
  }


  openChargeDialog() {
    const modalRef = this.modal.open(PgCommissionChargeModalComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    const modalInstance: PgCommissionChargeModalComponent = modalRef.componentInstance;
    modalInstance.serviceId = environment.ServiceIds.autoPePgServiceId;
    modalInstance.chargeData = this.chargeData;
  }

  getPgCharges() {

    let payload = {
      userId: this.currentUser.userId,
      serviceId: environment.ServiceIds.autoPePgServiceId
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
