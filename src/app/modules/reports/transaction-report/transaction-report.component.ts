import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import printJS from 'print-js';

@Component({
  selector: 'app-transaction-report',
  templateUrl: './transaction-report.component.html',
  styleUrls: ['./transaction-report.component.css']
})
export class TransactionReportComponent {
  // printJS: any;
  formGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  submitted = false;
  dateInvalid: boolean = false;
  dateRangeInvalid: boolean = false;
  status: any;
  service: number;
  userType: number;
  diffInDays: number;
  fDate: any;
  tDate: any;
  total: number = 0;
  serviceList: any;
  components: { actionItemsAgGrid: any; };
  @ViewChild("content") modalContent: TemplateRef<any>;
  dataList: any;
  constructor(
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private reportService: ReportsService,
    private modal: NgbModal,
    private toastr: ToastrService) {

    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }

  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      tranId: [''],
      userCode: ['', [Validators.minLength(3)]],
      status: [''],
      service: [0],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
    });

    this.total = 0;
    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
    // if (this.currentUser.userType !== 0) {
    //   this.f['userCode'].setValue(this.currentUser.userCode.toUpperCase());
    //   this.f['userCode'].disable();
    // }
    // this.f['userCode'].updateValueAndValidity();

    this.columnDefs = [
      {
        headerName: "Action", field: "tranId", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'TransactionReport'
        }
      },
      { headerName: "Tran. Id", field: "tranId" },
      { headerName: "Partner Code", field: "userCode" },
      { headerName: "Partner Name", field: "userName", tooltipField: "userName" },
      { headerName: "SD Code", field: "sdCode", tooltipField: "sdCode" },
      { headerName: "SD Name", field: "sdName", tooltipField: "sdName" },
      { headerName: "MD Code", field: "mdCode", tooltipField: "mdCode" },
      { headerName: "MD Name", field: "mdName", tooltipField: "mdName" },
      { headerName: "Service", field: "serviceName", tooltipField: "serviceName" },
      { headerName: "Amount", field: "tranAmount" },
      { headerName: "Fee", field: "tranFee" },
      { headerName: "Status", field: "statusName", cellRenderer: this.commonService.getStatusIcon  },
      { headerName: "Ref. No.", field: "tranReference", tooltipField: "tranReference" },
      { headerName: "Tran. Desc", field: "tranDesc", tooltipField: "tranDesc" },
      { headerName: "Tran. Date", field: "tranDate", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Reason", field: "reason", tooltipField: "reason" },
      { headerName: "Udf1", field: "udf1" },
      { headerName: "Udf2", field: "udf2" },
      { headerName: "Udf3", field: "udf3" },
      { headerName: "Udf4", field: "udf4" },
      { headerName: "Udf5", field: "udf5" },
      { headerName: "Refund Date", field: "refundDate", valueFormatter: this.commonService.dateFormatter },
    ];

    this.f['service'].setValue('0');
    this.f['status'].setValue('');
    this.getServiceList();
  }

  get f() {
    return this.formGroup.controls;
  }

  getServiceList() {
    const payload = {
      "serviceId": 0,
      "agencyId": 0,
      "serviceTypeId": 0,
      "status": "",
      "tranFee": 0,
      "commFromAgency": 0,
      "userBy": ""
    }
    this.commonService.getServiceList(payload).subscribe((result: any) => {
      this.serviceList = result;
    })
  }

  searchTransactionReport() {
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

    const list = {
      "tranId": this.f['tranId'].value || 0,
      "userCode": this.f['userCode'].value.toUpperCase(),
      "serviceId": this.f['service'].value,
      "agencyId": 0,
      "status": this.f['status'].value,
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value)
    }
    this.reportService.searchTransactionReport(list).subscribe((result: any) => {
      if (result) {
        this.rowData = result;
        this.total = 0;
        this.rowData.forEach((e: any) => {
          this.total = this.total + (e.tranAmount);
        });
      }
    })

  }

  openActionItems(data: any, action?: any) {
    this.dataList = data.rowData;
    this.modal.open(this.modalContent, { backdrop: 'static', size: 'xl', keyboard: false, centered: true }).result.then((result) => {

    });

  }

  close(a: any) {
    this.modal.dismissAll(true);
  }

  PrintDiv(elementId: any) {
    printJS({ printable: elementId, type: 'html', base64: false, targetStyles: ['*'] });
  }
  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }
}
