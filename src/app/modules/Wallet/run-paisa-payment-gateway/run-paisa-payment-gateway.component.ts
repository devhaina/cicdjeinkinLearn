import { Component, TemplateRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { environment } from 'src/environments/environment';
import { CommonService } from 'src/app/core/services/common.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { PartnerService } from 'src/app/core/services/partner.service';
import { PgAgreementComponent } from '../../channels/pg-agreement/pg-agreement.component';
import printJS from 'print-js';
import { PgCommissionChargeModalComponent } from '../pg-commission-charge-modal/pg-commission-charge-modal.component';
import { PgCommissionSetupService } from 'src/app/core/services/pg-commission-setup/pg-commission-setup.service';
import { RunPaisaPgService } from 'src/app/core/services/run-paisa/run-paisa-pg.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-run-paisa-payment-gateway',
  templateUrl: './run-paisa-payment-gateway.component.html',
  styleUrls: ['./run-paisa-payment-gateway.component.css']
})
export class RunPaisaPaymentGatewayComponent {
  form: FormGroup;
  currentUser: any;
  submitted: boolean = false;
  amountInWords: any = '';
  pgResponse: any;
  @ViewChild("template") modalContent: TemplateRef<any>;
  @ViewChild("template2") modalContent2: TemplateRef<any>;
  srcUrl: any;
  chargeAmt: any = '';
  partnerDetail: any;
  regexnumber = environment.regex.numberOnly;
  initiateGatewayResponse: any;
  txnFinalResponse: any;
  chargeData: any;
  orderid:any;
  public safeUrl: SafeResourceUrl;

  constructor(
    private toastr: ToastrService,
    private runPaisaPgService: RunPaisaPgService,
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private modal: NgbModal,
    public sanitizer: DomSanitizer,
    private partnerService: PartnerService,
    private commissionService: PgCommissionSetupService,
    private route: ActivatedRoute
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
    // this.route.queryParams.subscribe(params => {
    //   let paramsValue=params['id']
    //   if(paramsValue){
    //     this.getOrderStatus(paramsValue);
    //   }
    // });

    window.addEventListener('message', (event) => {
      console.log('Received URL from iframe:', event.data);
    });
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

  close2() {
    this.modal.dismissAll();
    this.getOrderStatus(this.orderid);
  }

  PrintDiv(elementId: any) {
    printJS({ printable: elementId, type: 'html', base64: false, targetStyles: ['*'] });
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
    this.runPaisaPgService.initiatePayment(payload).subscribe((response: any) => {
      if (response.paymentLink) {
        this.orderid=response.order_id;
        this.resetForm();
       // window.location.href = response.paymentLink;
       this.safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(response.paymentLink);
        const modalRef = this.modal.open(this.modalContent2, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
        // modalRef.result
        //   .then((result) => {
        //     console.log('Modal closed with:', result); // Closed (e.g., user clicked OK)
        //   })
        //   .catch((reason) => {
        //     console.log('Modal dismissed with:', reason); // Dismissed (e.g., ESC or backdrop)
        //   });
      } else {
        this.toastr.warning("Please try again later!");
      }
    })
  }


  openChargeDialog() {
    const modalRef = this.modal.open(PgCommissionChargeModalComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    const modalInstance: PgCommissionChargeModalComponent = modalRef.componentInstance;
    modalInstance.serviceId = environment.ServiceIds.unlimitpgServiceId;
    modalInstance.chargeData = this.chargeData;
  }

  getPgCharges() {

    let payload = {
      userId: this.currentUser.userId,
      serviceId: environment.ServiceIds.runPaisaPgServiceId
    };

    this.commissionService.getPGLabCommissionForChart(payload).subscribe((result: any) => {
      if (result.status) {
        this.chargeData = result.data;
      } else {
        this.toastr.error(result.message)
      }
    });
  }

  getOrderStatus(orderid:any) {
    this.runPaisaPgService.orderStatusAsync(orderid).subscribe((response: any) => {
      if (response.status) {
        this.toastr.success(response.message);
      } else {
        this.toastr.error(response.message);
      }
      this.txnFinalResponse = response;
      this.modal.open(this.modalContent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    })
  }
}
