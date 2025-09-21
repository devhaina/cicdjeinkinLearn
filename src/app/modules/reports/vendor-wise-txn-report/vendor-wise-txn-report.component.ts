import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbDatepickerConfig } from '@ng-bootstrap/ng-bootstrap';
import * as moment from 'moment';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';

@Component({
  selector: 'app-vendor-wise-txn-report',
  templateUrl: './vendor-wise-txn-report.component.html',
  styleUrls: ['./vendor-wise-txn-report.component.css']
})
export class VendorWiseTxnReportComponent {
  formGroup!: FormGroup;
  submitted = false;
  dateInvalid: boolean = false;
  rowData: any;
  columnDefs: any = [];
  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService,
    private reportService: ReportsService, private toastr: ToastrService) {
  }

  ngOnInit() {
    this.formGroup = this.formBuilder.group({
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
    });

    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
  }

  get f() {
    return this.formGroup.controls;
  }

  searchData() {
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

    const fDate = moment(this.f['fromDate'].value);
    const tDate = moment(this.f['toDate'].value);
    const diffInDays = Math.abs(fDate.diff(tDate, 'days'));

    if (diffInDays > 31) {
      this.toastr.warning('Date range can not be more than 31 days.');
      return false;
    } else {
      this.dateInvalid = false;
    }

    const payload = {
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value)
    }
    this.reportService.searchVendorWiseTxnReport(payload).subscribe(result => {
      if (result.length > 0) {
        this.columnDefs = [];
        this.rowData = result;
        const keys = Object.keys(result[0]);
        keys.forEach(key => this.columnDefs.push({ field: key }));
      }
    })
  }
}