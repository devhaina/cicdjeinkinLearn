import { Component, ElementRef, TemplateRef, ViewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { environment } from 'src/environments/environment';
import { CommonService } from 'src/app/core/services/common.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { PartnerService } from 'src/app/core/services/partner.service';
import { PgAgreementComponent } from '../../channels/pg-agreement/pg-agreement.component';
import printJS from 'print-js';
import { PgCommissionChargeModalComponent } from '../pg-commission-charge-modal/pg-commission-charge-modal.component';
import { PgCommissionSetupService } from 'src/app/core/services/pg-commission-setup/pg-commission-setup.service';
import { GoPayPgService } from 'src/app/core/services/go-pay/go-pay-pg.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-go-pay-ut-payment-gateway',
  templateUrl: './go-pay-ut-payment-gateway.component.html',
  styleUrls: ['./go-pay-ut-payment-gateway.component.css']
})
export class GoPayUtPaymentGatewayComponent {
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
  @ViewChild('container', { static: true }) containerRef!: ElementRef;

  constructor(
    private toastr: ToastrService,
    private goPayPgService: GoPayPgService,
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
   // this.openRecieptDialog();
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
    this.goPayPgService.initiateUtPayment(payload).subscribe((response: any) => {
      if (response) {
        this.resetForm();
        this.loadHtml(response);
      } else {
        this.toastr.warning(response.responsemessage);
      }
    })
  }


  openChargeDialog() {
    const modalRef = this.modal.open(PgCommissionChargeModalComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    const modalInstance: PgCommissionChargeModalComponent = modalRef.componentInstance;
    modalInstance.serviceId = environment.ServiceIds.mswipePgServiceId;
    modalInstance.chargeData = this.chargeData;
  }

  getPgCharges() {

    let payload = {
      userId: this.currentUser.userId,
      serviceId: environment.ServiceIds.goPayUtPgServiceId
    };

    this.commissionService.getPGLabCommissionForChart(payload).subscribe((result: any) => {
      if (result.status) {
        this.chargeData = result.data;
      } else {
        this.toastr.error(result.message)
      }
    });
  }

  safeHtml: SafeHtml;

  loadHtml(data: any) {
    let rawHtml = `
       <form action="${data.config.baseUrl + data.config.utEndpoint}" method="post">
          <input type="hidden" name="agentId" value="${data.config.agentId}">
          <input type="hidden" name="secretKey" value="${data.config.secretKey}">
          <input type="hidden" name="serverIP" value="${data.config.serverIP}">
          <input type="hidden" name="AgentName" value="${data.config.agentName}">
          <input type="hidden" name="AgentMobile" value="${data.config.agentMobile}">
          <input type="hidden" name="AgentEmail" value="${data.config.agentEmail}">
          <input type="hidden" name="Lat" value="${data.config.lat}">
          <input type="hidden" name="Long" value="${data.config.long}">
          <input type="hidden" name="IP" value="${data.config.iP}">
          <input type="hidden" name="partnertxnid" value="${data.orderId}">
          <input type="hidden" name="merchantTxnAmount" value="${data.amount}">
          <button id="dynamicBtn" type="submit"></button> 
       </form>
      `;

    this.safeHtml = this.sanitizer.bypassSecurityTrustHtml(rawHtml);
    this.containerRef.nativeElement.innerHTML = rawHtml;
    const btn = this.containerRef.nativeElement.querySelector('#dynamicBtn') as HTMLButtonElement;

    if (btn) {
      // Attach click handler
      btn.addEventListener('click', () => this.onClick());

      // Trigger click from TS
      btn.click();
    }
  }

  onClick() {
    console.log('Dynamic button clicked');
  }

  openRecieptDialog() {
    this.route.queryParams.subscribe(params => {
      let encodeddata = params['data'];
      if(encodeddata){
        let decoded = atob(encodeddata);
        let txnDetails = JSON.parse(decoded);
        console.log(txnDetails);
        this.txnFinalResponse = {
          topupId:"",
          amount:txnDetails.amount,
          txnDate:Date.now(),
          orderId:txnDetails.partnertxnid,
          message:txnDetails.statusMessage,
          card:{
            name:"",
            last4:"",
            type:txnDetails.subMode==='VI'?"VISA"
                 :txnDetails.subMode==='MC'?"MASTERCARD"
                 :txnDetails.subMode==='RPAY '?"RUPAY"
                 :''
          }

        };
        console.log(this.txnFinalResponse)
       this.modal.open(this.modalContent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });

      }
    });
  }
}
