import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-topup-report',
  templateUrl: './topup-report.component.html',
  styleUrls: ['./topup-report.component.css']
})
export class TopupReportComponent {
  formGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  submitted = false;
  dateInvalid: boolean = false;
  total: number = 0;
  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService,
    private reportService: ReportsService,

    private toastr: ToastrService) {

  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      topupId: ['',Validators.pattern(environment.regex.numberOnly)],
      userCode: [''],
      status: [''],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
      reportType:['S']
    });

    this.total = 0;
    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
    if (this.currentUser.userType !== 0) {
      this.f['userCode'].setValue(this.currentUser.userCode.toUpperCase());
      this.f['userCode'].disable();
      this.f['userCode'].updateValueAndValidity();
    }

    this.columnDefs = [
      { headerName: "Topup Id", field: "topupId" },
      { headerName: "Partner Code", field: "userCode" },
      { headerName: "Partner Name", field: "userName" },
      { headerName: "Topup Type", field: "topupTypeName" },
      { headerName: "Amount", field: "amount" },
      { headerName: "Mode", field: "topupModeName" },
      { headerName: "Status", field: "statusName", cellRenderer: this.commonService.getStatusIcon },
      { headerName: "Bene. Acc.", field: "beneAccount", tooltipField: "beneAccount" },
      { headerName: "Bene. Bank", field: "beneBank", tooltipField: "beneBank" },
      { headerName: "Dep. Bank", field: "depBank", tooltipField: "depBank" },
      { headerName: "Dep. Bank Branch", field: "depBankBranch", tooltipField: "depBankBranch", headerTooltip:"Dep. Bank Branch" },
      {
        headerName: "Dep. Date", field: "depositDate", valueFormatter: (params: any) => {
          return this.commonService.dateFormatter(params, 'D');
        }
      },
      { headerName: "Tran. Ref.", field: "tranRef", tooltipField: "tranRef" },
      { headerName: "Bank Tran. Ref.", field: "bankTranRef", tooltipField: "bankTranRef" },
      { headerName: "Reason", field: "reason", tooltipField: "reason" },
      { headerName: "Created On", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Created By", field: "createdBy", tooltipField: "createdBy" },
      { headerName: "Approved On", field: "approvedOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Approved By", field: "approvedBy" },
      { headerName: "Modified On", field: "lastModifiedOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Modified By", field: "lastModifiedBy", tooltipField: "lastModifiedBy" }
    ];
  }



  get f() {
    return this.formGroup.controls;
  }

  searchTransfer() {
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
    const payload = {
      "topupId": this.f['topupId'].value || 0,
      "userCode": this.currentUser.userType == 0 ? this.f['userCode'].value.toUpperCase() : this.currentUser.userCode.toUpperCase(),
      "partnerId": 0,
      "status": '' || this.f['status'].value,
      "beneficiarybank": '',
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value),
      "repType": this.f["reportType"].value
    }
    this.reportService.searchTopUpReport(payload).subscribe((result: any) => {
      if (result) {
        this.rowData = result;
        this.total = 0;
        this.rowData.forEach((e: any) => {
          this.total = this.total + (e.amount);
        });
      }
    })
  }
}