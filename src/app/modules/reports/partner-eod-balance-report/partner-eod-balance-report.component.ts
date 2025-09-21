import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbDatepickerConfig } from '@ng-bootstrap/ng-bootstrap';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';

@Component({
  selector: 'app-partner-eod-balance-report',
  templateUrl: './partner-eod-balance-report.component.html',
  styleUrls: ['./partner-eod-balance-report.component.css']
})
export class PartnerEodBalanceReportComponent {
  formGroup!: FormGroup;
  submitted = false;
  rowData: any;
  columnDefs: any;

  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService, private reportService: ReportsService) {
     }

  ngOnInit() {
    this.formGroup = this.formBuilder.group({
      userType: ['', [Validators.required]],
      userCode: [''],
      balDate: ['', [Validators.required]],
      totAmount: [0],
    });
    let dte = new Date();
    let previousDate = dte.setDate(dte.getDate() - 1);
    this.f['balDate'].setValue(this.commonService.getDateForCalender(previousDate));
    this.columnDefs = [
      { headerName: "Partner Code", field: "userCode" },
      { headerName: "Partner Name", field: "userName" },
      { headerName: "Balance Date", field: "balDate", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Closing Balance", field: "availBal" },
      { headerName: "", field: "" },
      { headerName: "", field: "" },
      { headerName: "", field: "" }
    ];
    this.f['userType'].setValue('1');
  }

  get f() {
    return this.formGroup.controls;
  }

  searchData() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }

    const payload = {
      "userType": this.f['userType'].value,
      "userCode": this.f['userCode'].value.trim().toUpperCase(),
      "balDate": this.commonService.getDateFormat(this.f['balDate'].value),
    }
    this.reportService.searchPartnerEODBalReport(payload).subscribe(result => {
      var total = 0;
      if (result) {
        this.rowData = result;
        this.rowData.forEach((e: any) => {
          total = total + (e.availBal);
        });
      }
      this.f['totAmount'].setValue(total);
    })
  }
}