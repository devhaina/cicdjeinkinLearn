import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import printJS from 'print-js';

@Component({
  selector: 'app-refund-log-report',
  templateUrl: './refund-log-report.component.html',
  styleUrls: ['./refund-log-report.component.css']
})
export class RefundLogReportComponent {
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
  serviceList: any;
  components: { actionItemsAgGrid: any; };

  constructor(
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private reportService: ReportsService,
    private toastr: ToastrService) {

    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }

  }

  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      tranId: [''],
      userCode: ['', [Validators.minLength(3)]],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
    });

    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));

    this.columnDefs = [
      { headerName: "Transaction Id", field: "tranId", width: 120 },
      { headerName: "Partner Code", field: "userCode", width: 160 },
      { headerName: "Partner Name", field: "userName", width: 160 },
      { headerName: "Service", field: "serviceName", width: 160 },
      { headerName: "Txn Date", field: "tranDate", width: 150, valueFormatter: this.commonService.dateFormatter },
      { headerName: "Refund Date", field: "refundDate", width: 150, valueFormatter: this.commonService.dateFormatter },
      { headerName: "Refund Amount", field: "refundAmount", width: 160 },
      { headerName: "Refund By", field: "refundBy", width: 160 },
      { headerName: "Reason", field: "remarks", width: 167 }
    ];

  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  searchRefundLogReport() {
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
      "userCode": this.f['userCode'].value.toUpperCase(),
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value)
    }
    this.reportService.searchRefundLogReport(payload).subscribe((result: any) => {
      if (result) {
        this.rowData = result;
      }
    })

  }
}
