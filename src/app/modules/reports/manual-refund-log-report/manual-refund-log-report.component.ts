import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';

@Component({
  selector: 'app-manual-refund-log-report',
  templateUrl: './manual-refund-log-report.component.html',
  styleUrls: ['./manual-refund-log-report.component.css']
})
export class ManualRefundLogReportComponent {
  formGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  submitted = false;
  dateInvalid: boolean = false;
  total =0;
  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService,
    private reportService: ReportsService,

    private toastr: ToastrService) {

  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      tranId: [''],
      userCode: ['', [Validators.required, Validators.minLength(3)]],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
    });

    this.total=0;
    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
    if (this.currentUser.userType !== 0) {
      this.f['userCode'].setValue(this.currentUser.userCode.toUpperCase());
      this.f['userCode'].disable();
      this.f['userCode'].updateValueAndValidity();
    }

    
    this.columnDefs = [
      { headerName: "Partner Code", field: "userCode", width: 160 },
      { headerName: "Partner Name", field: "userName", width: 160 },
      { headerName: "Refund Amount", field: "refundAmount", width: 120 },
      { headerName: "Refund Date", field: "refundDate", width: 150, valueFormatter: this.commonService.dateFormatter },
      { headerName: "Refund By", field: "refundBy", width: 130 },
      { headerName: "Tran #", field: "tranId", width: 160 },
      { headerName: "Service", field: "serviceName", width: 160 },
      { headerName: "Amount", field: "tranAmount", width: 167 },
      { headerName: "Fee", field: "tranFee", width: 120 },
      { headerName: "Status", field: "statusName", width: 120 },
      { headerName: "Tran. Via", field: "tranViaName", width: 130 }
    ];

    this.defaultColDef = {
      sortable: true,
      filter: true,
    };
  }

  get f() {
    return this.formGroup.controls;
  }

  

  searchManualRefundLog() {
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
    const manualRefundLog = {
      "tranId": this.f['tranId'].value ||0,      
      "userCode":  this.currentUser.userType == 0 ? this.f['userCode'].value.toUpperCase() : this.currentUser.userCode.toUpperCase(),
      "partnerId": 0,
      "serviceId": 0,
      "agencyId": 0,
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value),
      
    }
    this.reportService.searchManualRefundLog(manualRefundLog).subscribe(result => {
      if (result) {

        this.rowData = result;
        this.rowData.forEach ((e: any) => {
          this.total = this.total + (e.refundAmount);
        });
      }
    })
  }
  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }
}