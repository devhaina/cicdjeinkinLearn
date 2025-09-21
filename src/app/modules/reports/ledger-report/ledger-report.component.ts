import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-ledger-report',
  templateUrl: './ledger-report.component.html',
  styleUrls: ['./ledger-report.component.css']
})
export class LedgerReportComponent {
  ledgerForm!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  submitted = false;
  dateInvalid: boolean = false;
  diffInDays: number;
  fDate: any;
  tDate: any;
  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService,
    private reportService: ReportsService,

    private toastr: ToastrService) {

  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.ledgerForm = this.formBuilder.group({
      // userCode: ['', [Validators.required,Validators.minLength(3)]],
      userCode: [''],
      referenceId: ['',Validators.pattern(environment.regex.numberOnly)],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
    });

    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
      this.f['userCode'].setValue(this.currentUser.userCode.toUpperCase());

    if (this.currentUser.userType !== 0) {
      this.f['userCode'].disable();
      this.f['userCode'].updateValueAndValidity();
    }

    this.columnDefs = [
      { headerName: "Partner Code", field: "userCode" },
      { headerName: "Partner Name", field: "userName" },
      { headerName: "Ledger Date", field: "ledgerDate", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Narration", field: "ledgerDesc",tooltipField:"ledgerDesc" },
      { headerName: "Ref. No.", field: "referenceId" },
      { headerName: "Ledger Type", field: "ledgerType" },
      { headerName: "Withdrawal", field: "debitAmount" },
      { headerName: "Deposit", field: "creditAmount" },
      { headerName: "Closing Balance", field: "availBal" },
    ];
  }

  get f() {
    return this.ledgerForm.controls;
  }

  searchLedger() {
    this.rowData=[];
    this.submitted = true;
    if (this.ledgerForm.invalid) {
      return false;
    }

    if(this.f['userCode'].value && this.f['userCode'].value.length<3){
      this.toastr.warning('Please enter a valid partner code');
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
    if (this.diffInDays > 30) {
      this.toastr.warning('Date range can not be more than 30 days.');
      return false;
    } else {
      this.dateInvalid = false;
    }
    const ledger = {
      "partnerId": 0,
      "userCode": this.f['userCode'].value.trim().toUpperCase(),
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value),
      "transactionId": this.f['referenceId'].value
    }
    this.reportService.searchLedgerReport(ledger).subscribe(result => {
      if (result) {
        this.rowData = result;
      }
    })
  }
  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

}
