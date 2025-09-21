import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-dmt-txn-history',
  templateUrl: './txn-history.component.html',
  styleUrls: ['./txn-history.component.css']
})
export class TxnHistoryComponent {
  serviceId: any;
  currentUser: any;
  formGroup: FormGroup;
  dataList: any;
  columnDefs: any;
  defaultColDef: any;
  submitted = false;
  dateInvalid: boolean = false;
  dateRangeInvalid: boolean = false;
  diffInDays: number;
  fDate: any;
  tDate: any;
  headerText:any
  components: { actionItemsAgGrid: any; };
  rowData: any;
  modalReference: NgbModalRef;
  @ViewChild("content") modalContent: TemplateRef<any>;
  otp: string = '';
  constructor(
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private txnServc: TransactionsService,
    private activeModalNGB: NgbActiveModal,
    private toastr: ToastrService,
    public modal: NgbModal,
    private transactionsService: TransactionsService) {

    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }

  }
  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      tranId: ['',Validators.pattern(environment.regex.numberOnly)],
      status: [''],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
    });
    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['status'].setValue('X');

    this.columnDefs = [
      { headerName: "Tran. Id", field: "tranId" },
      { headerName: "Service", field: "serviceName" },
      { headerName: "Ref. No.", field: "tranReference" },
      { headerName: "Amount", field: "tranAmount" },
      { headerName: "Mobile", field: "udf1" },
      { headerName: "A/c", field: "udf2" },
      { headerName: "Txn Mode/Bank/IFSC", field: "udf3" },
      { headerName: "Status", field: "statusName" },
      { headerName: "Tran. Desc", field: "tranDesc" },
      { headerName: "Tran. Date", field: "tranDate", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Fee", field: "tranFee" },
      {
        headerName: "Action", field: "tranId", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'DMTTxnHistory'
        }
      },
    ];
  }
  openActionItems(data: any, action?: any) {
    this.dataList = data.rowData;
    if (action == 'sendotp') {
      this.sendOTP(data.rowData,this.headerText)
    }

  }

  sendOTP(data: any,headerText:any) {
    const payload = {
      "referenceId": data.tranId,
      "ackNo": data.tranReference1
    }
    if(headerText == 'DMT'){
      this.transactionsService.refundOTP(payload).subscribe((response: any) => {
        
        if (response && response.response_code == 1) {
          this.modalReference = this.modal.open(this.modalContent, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
          this.toastr.success(response.message);
        } else {
          this.toastr.warning(response.message);
        }
      })
    }else if(headerText == 'Credit Card'){

      this.transactionsService.refundCCOTP(payload).subscribe((response: any) => {
        
        if (response && response.response_code == 1) {
          this.modalReference = this.modal.open(this.modalContent, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
          this.toastr.success(response.message);
        } else {
          this.toastr.warning(response.message);
        }
      })
    }
  }

  claimRefund() {
    this.submitted = true;
    if (this.otp == '') {
      return false;
    }
    const payload = {
      "referenceId": this.dataList.tranId,
      "ackNo": this.dataList.tranReference1,
      "otp": this.otp || '222111'
    }
    if(this.headerText == 'DMT'){
      this.transactionsService.claimRefund(payload).subscribe((result: any) => {
        if (result && result.response_code == 1) {
          this.toastr.success(result.message);
          this.closeModal();
          this.searchTransactionHistory();
        } else {
          this.toastr.warning(result.message);
        }
        this.submitted = false;
      })
    }else if(this.headerText == 'Credit Card'){
      this.transactionsService.claimCCRefund(payload).subscribe((result: any) => {
        if (result && result.response_code == 1) {
          this.toastr.success(result.message);
          this.closeModal();this.searchTransactionHistory();
        } else {
          this.toastr.warning(result.message);
        }
        this.submitted = false;
      })
    }
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  get f() {
    return this.formGroup.controls;
  }

  searchTransactionHistory() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }
    if (!this.commonService.fromDateShouldSmallToToDate(this.f['fromDate'].value, this.f['toDate'].value)) {
      this.toastr.warning('To Date cannot be less than From Date.');
      return false;
    } else {
      this.dateInvalid = false;
    }
    this.fDate = moment(this.f['fromDate'].value);
    this.tDate = moment(this.f['toDate'].value);
    this.diffInDays = Math.abs(this.fDate.diff(this.tDate, 'days'));

    if (this.diffInDays > 31) {
      this.toastr.warning('Date range can not be more than 31 days.');
      return false;
    } else {
      this.dateInvalid = false;
    }
    const payload = {
      "tranId": this.f['tranId'].value || 0,
      "partnerId": this.currentUser.userId,
      "serviceId": this.serviceId,
      "agencyId": 0,
      "status": this.f['status'].value,
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value)
    }
    this.txnServc.listTransaction(payload).subscribe((result: any) => {
      if (result) {
        this.rowData = result;
        this.submitted = false;
      }
    })

  }
  close(a: any) {
    this.activeModalNGB.close(true);
  }

  closeModal(){
    this.modalReference.close();
  }
}
