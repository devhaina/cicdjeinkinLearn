import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-transaction-refund',
  templateUrl: './transaction-refund.component.html',
  styleUrls: ['./transaction-refund.component.css']
})
export class TransactionRefundComponent {
  submitted: any;
  submittedSave: any;
  formGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  isSubmit: boolean = false;
  isShow: boolean = false;
  reason: any = '';
  masterData = { id: 0, status: 'A', listfor: 3 };
  agencyList: any;
  PPDMTSRVCID = environment.ServiceIds.dmt1ServiceId;
  CCSRVCID = environment.ServiceIds.paysprintCCServiceId;
  @ViewChild("template") modalContent: TemplateRef<any>;
  constructor(private formBuilder: FormBuilder, private toastr: ToastrService,
    private transactionsService: TransactionsService,
    private common: CommonService, private msg: MessageService,
    private modal: NgbModal) { }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      tranId: ['', [Validators.required, Validators.minLength(1),Validators.pattern(environment.regex.numberOnly)]],
      agencyId: ['', Validators.required],
    });

    this.f['agencyId'].setValue('0');
    this.getAgencyList();
  }

  get f() {
    return this.formGroup.controls;
  }

  searchResult() {
    this.submitted = true;
    this.reason = '';
    if (this.formGroup.invalid || this.f['agencyId'].value == '0') {
      return false;
    }
    this.isSubmit = false;
    this.rowData = [];
    const payload = {
      "tranId": this.f['tranId'].value || 0,
      "partnerId": 0,
      "agencyId": this.f['agencyId'].value,
      "status": '',
      "fromDate": '',
      "toDate": ''
    }
    this.transactionsService.listTransaction(payload).subscribe((result: any) => {
      if (result.length > 0) {
        this.isShow = true;
        this.rowData = result[0];
        this.submitted = false;
        if (this.rowData?.status == 'P' || this.rowData?.status == 'S') {
          this.isSubmit = true;
        }
        this.reason = this.rowData?.reason;
      }
    })
  }

  numberOnly(event: any): boolean {
    return this.common.numberOnly(event);
  }

  confirmRefund(){
    this.msg.showMessage('Warning', {
      body: 'are you sure to refund against Txn Id- '+this.rowData.tranId,
      callback: this.refundTransaction,
      caller: this,
      isConfirmation: true,
      btnText: 'Yes',
      cancelBtnText: 'No',
      IsCancel: false
    });
  }

  refundTransaction(modelRef: NgbModalRef, Caller: TransactionRefundComponent) {
    Caller.submittedSave = true;
    if (!Caller.common.stringValueEmptyCheck(Caller.reason)) {
      return false;
    }
    const payload = {
      "tranId": Caller.rowData.tranId,
      "tranReference": '',
      "reason": Caller.reason,
      "userBy": Caller.currentUser.userCode,
      "refundMode": 'M',
      "serviceId": Caller.rowData.serviceId,
    }
    Caller.transactionsService.refundTransaction(payload).subscribe(result => {
      if (result) {
        Caller.toastr.success('Refund successfully Completed.');
        Caller.rowData = null;
        Caller.isSubmit = false;
        Caller.submitted = false;
        Caller.submittedSave = false;
        Caller.reason = '';
        Caller.isShow = false;
        Caller.f['tranId'].setValue('');
      }
    })
  }

  getAgencyList() {
    return this.common.getMasterData(this.masterData).subscribe((response: any) => {
      this.agencyList = response;
    });
  }

  liveEnquiry() {
    this.submitted = true;
    if (this.formGroup.invalid || this.f['agencyId'].value == '0') {
      return false;
    }
    var transType = this.f['agencyId'].value == '2' ? 'DMT' : 'CC';
    return this.transactionsService.statusEnquiry(this.f['tranId'].value, transType).subscribe((response: any) => {
      if (response) {
        this.submitted = false;
       // this.modal.open(this.modalContent, { backdrop: 'static', size: 'xl', keyboard: false, centered: true });
      }
    });
  }

  changeToRefundPending() {
    this.submittedSave = true;
    if (!this.common.stringValueEmptyCheck(this.reason)) {
      return false;
    }
    const payload = {
      "tranId": this.rowData.tranId,
      "partnerId": this.rowData.partnerId,
      "serviceId": this.rowData.serviceId,
      "agencyId": 0,
      "tranReference": "",
      "tranReference1": "",
      "tranType": "",
      "tranDesc": "",
      "tranAmount": 0,
      "tranFee": 0,
      "agencyComm": 0,
      "status": 'X',
      "udf1": "",
      "udf2": "",
      "udf3": "",
      "udf4": "",
      "udf5": "",
      "udf6": "",
      "udf7": "",
      "udf8": "",
      "reason": this.reason,
      "refundAmount": 0,
      "cancelType": "",
      "cancelCharge": 0,
      "userBy": this.currentUser.userCode.toUpperCase(),
      "tranVia": "",
      "dmtSlipRef": 0,
      "refundMode": "",
      "isComm": "",
      "sessionId": "",
      "sessionKey": ""
    }

    return this.transactionsService.updateTransaction(payload).subscribe((res: any) => {
      if (res) {
        this.toastr.success('Status changed successfully.');
        this.rowData = null;
        this.isSubmit = false;
        this.submitted = false;
        this.submittedSave = false;
        this.reason = '';
        this.isShow = false;
        this.formGroup.reset();
        this.f['agencyId'].setValue('0');
      }
    })
  }
  close() {
    this.modal.dismissAll();
  }
}