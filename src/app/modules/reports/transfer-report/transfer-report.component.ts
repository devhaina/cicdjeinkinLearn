import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-transfer-report',
  templateUrl: './transfer-report.component.html',
  styleUrls: ['./transfer-report.component.css']
})
export class TransferReportComponent {
  formGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  submitted = false;
  dateInvalid: boolean = false;
  companyAcc: any;
  statusData: any;
  masterData = { id: 0, status: 'A', listfor: 0 };
  total: number = 0;
  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService,
    private reportService: ReportsService,

    private toastr: ToastrService) {

  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      topupId: ['',[,Validators.pattern(environment.regex.numberOnly)]],
      userCode: ['', [Validators.minLength(3)]],
      partnerId: [0],
      status: [''],
      beneficiarybank: [''],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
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
      { headerName: "Topup #", field: "topupId" },
      { headerName: "Partner Code", field: "userCode" },
      { headerName: "Partner Name", field: "userName", tooltipField: "userName" },
      { headerName: "State", field: "stateName" },
      { headerName: "Topup Type", field: "topupTypeName", tooltipField: "topupTypeName" },
      { headerName: "Amount", field: "amount", aggFunc: "sum", editable: true, valueParser: "Number(newValue)" },
      { headerName: "Charge", field: "charge", tooltipField: "Charge" },
      { headerName: "Mode", field: "topupModeName" },
      { headerName: "Status", field: "statusName", cellRenderer: this.commonService.getStatusIcon },
      { headerName: "Bene. Acc.", field: "beneAccount", tooltipField: "beneAccount" },
      { headerName: "Bene. Bank", field: "beneBank", tooltipField: "beneBank" },
      { headerName: "Dep. Bank", field: "depBank", tooltipField: "depBank" },
      { headerName: "Dep. Bank Branch", field: "depBankBranch", tooltipField: "depBankBranch" },
      { headerName: "Deposit Date", field: "depositDate", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Tran. Ref.", field: "tranRef", tooltipField: "tranRef" },
      { headerName: "Tran. Gateway", field: "agencyName"},
      { headerName: "Bank Tran. Ref.", field: "bankTranRef", tooltipField: "bankTranRef" },
      { headerName: "Remarks", field: "remarks", tooltipField: "remarks" },
      { headerName: "Reason", field: "reason", tooltipField: "reason" },
      { headerName: "Created On", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Created By", field: "createdBy" },
      { headerName: "Approved On", field: "approvedOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "ApprovedBy", field: "approvedBy" },
      { headerName: "LastModified On", field: "lastModifiedOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "LastModified By", field: "lastModifiedBy" }
    ];

    this.getBeneBank();
    this.getStatus();
    this.f['beneficiarybank'].setValue('');
    this.f['status'].setValue('');
  }

  getBeneBank() {
    this.masterData.listfor = 4;
    this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
      if (result) {
        this.companyAcc = result;
      }
    })
  }

  getStatus() {
    this.masterData.listfor = 8;
    this.masterData.status = '';
    this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
      if (result) {
        this.statusData = result.filter((x: any) => x.requestType == 2);
      }
    })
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
    const list = {
      "topupId": this.f['topupId'].value || 0,
      "userCode": this.currentUser.userType == 0 ? this.f['userCode'].value.toUpperCase() : this.currentUser.userCode.toUpperCase(),
      "partnerId": 0,
      "status": this.f['status'].value,
      "beneBank": this.f['beneficiarybank'].value,
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value),
    }
    this.reportService.searchTransferReport(list).subscribe((result: any) => {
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
