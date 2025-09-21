import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { environment } from 'src/environments/environment';
import * as easebuzz from "src/assets/scripts/easebuzz";
import printJS from 'print-js';
import { CommissionSetUpService } from 'src/app/core/services/commission-setup.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { PgAgreementComponent } from '../../channels/pg-agreement/pg-agreement.component';
import { PgCommissionChargeModalComponent } from '../pg-commission-charge-modal/pg-commission-charge-modal.component';
import { PgCommissionSetupService } from 'src/app/core/services/pg-commission-setup/pg-commission-setup.service';

@Component({
  selector: 'app-easebuzz-payment-gateway',
  templateUrl: './easebuzz-payment-gateway.component.html',
  styleUrls: ['./easebuzz-payment-gateway.component.css']
})
export class EasebuzzPaymentGatewayComponent {
  form: FormGroup;
  currentUser: any;
  submitted: boolean = false;
  amountInWords: any = '';
  pgResponse:any;
  @ViewChild("template") modalContent: TemplateRef<any>;
  srcUrl: any;
  chargeAmt: any='';
  partnerDetail: any;
  regexnumber = environment.regex.numberOnly;
  chargeData: any;
  constructor(private formBuilder: FormBuilder, private toastr: ToastrService,
    private commonService: CommonService, private transactionsService: TransactionsService,
    private modal: NgbModal, public sanitizer: DomSanitizer,
    private commSetup:CommissionSetUpService,
    private partnerService: PartnerService,
    private commissionService: PgCommissionSetupService) {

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
      amount: ['', [Validators.required,Validators.pattern(environment.regex.numberOnly)]],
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
      "charge":this.chargeAmt,
      "firstName": this.f['name'].value.replace(/\s/g, ""),
      "mobile": this.f['mobile'].value,
      "email": this.f['email'].value,
      "txnId": "",
      "sUrl": "",
      "ramarks": this.f['remarks'].value
    }
    this.transactionsService.easeBuzzInitiatePaymentGateway(payload).subscribe((response: any) => {
      if (response && response.status == "1") {
        this.resetForm();
        easebuzz.initiateEaseBuzzPayment(response.data.split('/')[4],this.callback,this);
      } else {
        this.toastr.warning(response.error_desc);
      }
    })
  }

  callback(response: any,caller:any){
    caller.pgResponse = response;
    caller.modal.open(caller.modalContent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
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
  getServiceSetupChargeComm(){ 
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
    // if(this.f['amount'].value < 100){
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
    // const payload ={
    //   "partnerId": this.currentUser.userId,
    //   "serviceId": environment.ServiceIds.pgServiceId,
    //   "serviceGroup": 'PG',
    //   "txnAmount": this.f['amount'].value
    // } 
    //   return this.commSetup.getServiceSetupChargeComm(payload).subscribe((res:any)=>{
    //     this.submitted = false;
    //       if(res && res.length>0){
    //         this.chargeAmt = res[0].chargeType == 'P' ? res[0].charge1 * this.f['amount'].value : res[0].charge1;
    //       }else{
    //         this.chargeAmt = '';
    //         this.toastr.warning('Charge is not configured for payment gateway, please contact with admin support.');
    //       }
    //   })
  }
  getUser() {
    this.partnerService.getPartnerDetail(this.currentUser.userCode).subscribe((result: any) => {
      if (result && result.length > 0) {
        this.partnerDetail = result[0];
        if(this.partnerDetail.pgAgreementDate == null){
          const modalReference =  this.modal.open(PgAgreementComponent, { backdrop: 'static', size: 'xl', keyboard: false, centered: true });
          const modalInstance: PgAgreementComponent = modalReference.componentInstance;
          modalInstance.partnerDetail = this.partnerDetail;
        }
      }
      else {
        this.toastr.warning('Invalid UserCode or Not Found.');
      }
    })
  }

  openChargeDialog(){
      const modalRef = this.modal.open(PgCommissionChargeModalComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
            const modalInstance: PgCommissionChargeModalComponent = modalRef.componentInstance;
            modalInstance.serviceId = environment.ServiceIds.pgServiceId;
            modalInstance.chargeData=this.chargeData;
    }

    getPgCharges() {

      let payload = {
        userId: this.currentUser.userId,
        serviceId: environment.ServiceIds.pgServiceId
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
