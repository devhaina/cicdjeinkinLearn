import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
@Component({
  selector: 'app-transaction-summary-report',
  templateUrl: './transaction-summary-report.component.html',
  styleUrls: ['./transaction-summary-report.component.css']
})
export class TransactionSummaryReportComponent {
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
      userCode: ['', [Validators.minLength(3)]],
      status: [''],
      service: [0],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
    });

    this.total = 0;
    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
    if (this.currentUser.userType === 3) {
      this.f['userCode'].setValue(this.currentUser.userCode.toUpperCase());
      this.f['userCode'].disable();
      this.f['userCode'].updateValueAndValidity();
    }

    this.columnDefs = [
      { headerName: "Retailer Code", field: "userCode" },
      { headerName: "Retailer Name", field: "userName", tooltipField: "userName" },
      { headerName: "Service", field: "serviceName", tooltipField: "serviceName" },
      { headerName: "Amount", field: "tranAmount" },
      { headerName: "Fees", field: "tranfee" },
      { headerName: "Status", field: "statusName"}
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

  searchTransactionSummaryReport() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }
    if(this.f['userCode'].value != '' && !this.f['userCode'].value.toUpperCase().includes('POS')){
      this.toastr.warning('Please enter valid retailer code.');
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
      "userCode": this.f['userCode'].value.toUpperCase(),
      "serviceId": this.f['service'].value,
      "status": this.f['status'].value,
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value),
      "sdpId": this.currentUser.userType == '2' ? this.currentUser.userId : 0,
      "mdpId": this.currentUser.userType == '2' ? this.currentUser.userId : 0,
      "loggedUserType": this.currentUser.userType
    }

    this.reportService.searchTranSummaryReport(payload).subscribe((result: any) => {
      if (result) {
        this.rowData = result;
        this.total = 0;
        this.rowData.forEach((e: any) => {
          this.total = this.total + (e.tranAmount);
        });
      }
    })

  }

  close(a: any) {
    this.modal.dismissAll(true);
  }
  
  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

}
