import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ServiceModel, serviceProp } from 'src/app/core/models/servicemodel';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-mobile-dth-recharge',
  templateUrl: './mobile-dth-recharge.component.html',
  styleUrls: ['./mobile-dth-recharge.component.css']
})
export class MobileDthRechargeComponent {
  formGroup!: FormGroup;
  currentUser: any;
  serviiceList: any;
  serviceId: 0
  serviceTypeId: any = '1';
  submitted: any;
  isDisabled: boolean = false;

  @ViewChild("template") modalContent: TemplateRef<any>;
  @ViewChild("template1") modalContent1: TemplateRef<any>;
  txnResponse: any;
  PlanList: any;
  constructor(private formBuilder: FormBuilder, private toastr: ToastrService,
    private commonService: CommonService, private transactionsService: TransactionsService,
    private modal: NgbModal, private msg: MessageService) { }
  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');

    this.formGroup = this.formBuilder.group({

      service: ['', [Validators.required]],
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      amount: [''],
      consumerno: ['']
    });
    this.listServices();
    this.f['service'].setValue('');
  }

  get f() {
    return this.formGroup.controls;
  }
  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }
  listServices() {
    const payload = {
      "serviceId": 0,
      "agencyId": 0,
      "serviceTypeId": this.serviceTypeId,
      "status": "A"
    }
    this.transactionsService.listService(payload).subscribe(result => {
      if (result) {
        this.serviiceList = result;
      }
    })
  }

  onChange(type: any) {
    this.serviceTypeId = type;
    if (type == '1') {
      this.f['mobile'].setValidators([Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]);
      this.f['consumerno'].removeValidators([Validators.required,Validators.pattern(environment.regex.numberOnly)]);
    } else if (type == '2') {
      this.f['consumerno'].setValidators([Validators.required,Validators.pattern(environment.regex.numberOnly)]);
      this.f['mobile'].removeValidators([Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]);
    }
    this.f['mobile'].updateValueAndValidity();
    this.f['consumerno'].updateValueAndValidity();
    this.f['mobile'].setValue('');
    this.f['consumerno'].setValue('');
    this.f['amount'].setValue('');
    this.f['service'].setValue('');
    this.submitted = false;
    this.listServices();
  }

  Submit(modelRef: NgbModalRef, Caller: MobileDthRechargeComponent) {
    var ServiceProp = new serviceProp();
    var model = new ServiceModel();
    ServiceProp.serviceId = Caller.f['service'].value;
    ServiceProp.transType = 'D';
    ServiceProp.udf1 = Caller.f['mobile'].value;
    ServiceProp.udf4 = Caller.serviceTypeId == 1 ? 'MR' : 'DH';
    ServiceProp.transAmt = Caller.f['amount'].value;
    const payload = model.getTransactionpayload(ServiceProp);
    Caller.isDisabled = true;
    Caller.transactionsService.newTransaction(payload).subscribe({
      next: (response: any) => {
        Caller.submitted = false;
        this.f['amount'].removeValidators(Validators.required);
        this.f['amount'].updateValueAndValidity();
        if (response[0]) {
          Caller.formGroup.reset();
          Caller.f['service'].setValue('');
          Caller.txnResponse = response[0];
          Caller.modal.open(Caller.modalContent, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
        }
        setTimeout(() => {
          Caller.isDisabled = false;
        }, 5000);
      }, error: error => {
        Caller.isDisabled = false;
      }
    })
  }

  confirmSubmit() {
    this.f['amount'].setValidators([Validators.required,Validators.pattern(environment.regex.numberOnly)]);
    this.f['amount'].updateValueAndValidity()
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }
    if (this.f['amount'].value < 10) {
      this.toastr.warning('Recharge amount should be minimum rs. 10.');
      return false;
    }
    var service = this.serviiceList.filter((x: any) => x.serviceId == this.f['service'].value)[0].serviceName;
    var MobileConsumer = this.serviceTypeId == '1' ? ', Mobile: ' + `${this.f['mobile'].value}` : ', Consumer No.: ' + `${this.f['consumerno'].value}`;
    this.msg.showMessage('Warning', {
      body: 'are you sure to recharge?- Service: '
        + `${service}` + MobileConsumer + ', amount: ' + `${this.f['amount'].value}`,
      callback: this.Submit,
      caller: this,
      isConfirmation: true,
      btnText: 'Yes',
      cancelBtnText: 'No',
      IsCancel: false
    });
  }
  close() {
    this.modal.dismissAll();
  }
  getRechargePlan() {
    this.f['amount'].removeValidators(Validators.required);
    this.f['amount'].updateValueAndValidity();
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }
    if (this.serviceTypeId == '1' && this.f['mobile'].value == '' && this.f['service'].value == '') {
      this.toastr.warning('Please select Service and Mobile Number to view plan.');
      return false;
    }
    if (this.serviceTypeId == '2' && this.f['consumerno'].value == '' && this.f['service'].value == '') {
      this.toastr.warning('Please select Service and Consumer Number to view plan.');
      return false;
    }
    if (this.commonService.repetativeMobileCheck(this.f['mobile'].value)) {
      this.toastr.warning('Invalid Customer Mobile.');
      return false;
    }
    var MobileConsumer = this.serviceTypeId == '1' ? this.f['mobile'].value : this.f['consumerno'].value;
    var opCode = this.serviiceList.filter((x: any) => x.serviceId == this.f['service'].value)[0].apiPlanCode;
    this.commonService.getRechargePlan(MobileConsumer, 'MR', opCode).subscribe((result: any) => {
      this.submitted = false;
      if (result && result.RDATA != null) {
        this.PlanList = result.RDATA;
        this.modal.open(this.modalContent1, { backdrop: 'static', size: 'xl', keyboard: false, centered: true });
      } else {
        this.toastr.warning(result.MESSAGE);
      }
    })
  }

  addPrice(price: any) {
    this.f['amount'].setValue(price);
    this.close();
  }

}