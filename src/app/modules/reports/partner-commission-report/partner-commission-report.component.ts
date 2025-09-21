import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-partner-commission-report',
  templateUrl: './partner-commission-report.component.html',
  styleUrls: ['./partner-commission-report.component.css']
})
export class PartnerCommissionReportComponent {
  formGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  submitted = false;
  dateInvalid: boolean = false;
  total = 0;
  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService,
    private reportService: ReportsService,

    private toastr: ToastrService) {

  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      tranId: ['',[Validators.pattern(environment.regex.numberOnly)]],
      userCode: [''],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
      userType:['3',[Validators.required]]
    });

    this.total =0;
    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
    if (this.currentUser.userType !== 0) {
      this.f['userCode'].setValue(this.currentUser.userCode.toUpperCase());
      this.f['userCode'].disable();
      this.f['userCode'].updateValueAndValidity(); 
      this.f['userType'].setValue(this.currentUser.userType);
      this.f['userType'].disable();
      this.f['userType'].updateValueAndValidity();
    }

    this.columnDefs = [
      { headerName: "Partner Code", field: "partnerCode" },
       { headerName: "Partner Name", field: "partnerName" },      
      // { headerName: "Comm. Date", field: "commDate", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Comm. Amount", field: "commAmount" },
      { headerName: "Incentive Amount", field: "incentiveAmount" },
      { headerName: "TDS Amount", field: "tdsAmount" },
      { headerName: "Txn Amount", field: "txnAmount" },
    ];
  }

  get f() {
    return this.formGroup.controls;
  }

  searchPartnerCommission() {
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
    const partnerCommission = {
      "tranId": this.f['tranId'].value ||0,      
      "userCode":  this.currentUser.userType == 0 ? this.f['userCode'].value.toUpperCase() : this.currentUser.userCode.toUpperCase(),
      "partnerId": 0,
      "userType": this.f['userType'].value,
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value)      
    }
    this.reportService.searchPartnerCommission(partnerCommission).subscribe(result => {
      if (result) {

        this.rowData = result;

        this.rowData.forEach ((e: any) => {
          this.total = this.total + (e.commAmount);
        });
      }
    })
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }
}