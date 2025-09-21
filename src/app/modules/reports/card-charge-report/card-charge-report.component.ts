import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';

@Component({
  selector: 'app-card-charge-report',
  templateUrl: './card-charge-report.component.html',
  styleUrls: ['./card-charge-report.component.css'],
})
export class CardChargeReportComponent {
  formGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  submitted = false;
  dateInvalid: boolean = false;
  total = 0;
  constructor(
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private reportService: ReportsService,
    private toastr: ToastrService
  ) {}

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    console.log(this.currentUser);

    this.formGroup = this.formBuilder.group({
      userCode: [
        this.currentUser.userType != 0 ? this.currentUser.userCode : null,
      ],
    });

    this.total = 0;

    this.columnDefs = [
      { headerName: 'Partner Code', field: 'partnerCode' },
      { headerName: 'PG Provider', field: 'provider' },
      { headerName: 'Bank', field: 'bank' },
      { headerName: 'Card Type', field: 'cardType' },
      { headerName: 'Charge', field: 'charge' },
      { headerName: 'Dp Comm. Amount', field: 'mdpCommission' },
      { headerName: 'Sdp Comm. Amount', field: 'sdpCommission' },
    ];

    if (this.currentUser.userType != 0) {
      this.searchPartnerCommission();
    }
  }

  get f() {
    return this.formGroup.controls;
  }

  toFullDateTimeString(
    date: {
      year: number;
      month: number;
      day: number;
    },
    isLast = false
  ): string {
    if (!date) return '';

    const yyyy = date.year;
    const mm = String(date.month).padStart(2, '0');
    const dd = String(date.day).padStart(2, '0');

    const hh = isLast ? '23' : '00'; // Fix: end of day hour is 23, not 59
    const mi = isLast ? '59' : '00';
    const ss = isLast ? '59' : '00';

    return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
  }

  searchPartnerCommission() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }

    const formValue = this.formGroup.value;

    const payload = {
      userCode: formValue.userCode === '' ? null : formValue.userCode,
      PageNumber: 1,
      PageSize: 1500,
      IsAdmin: this.currentUser.userType == 0 ? true : false,
      MUserCode:
        this.currentUser.userType == 0 ? null : this.currentUser.userCode,
    };

    console.log('Request to send:', payload);

    this.reportService
      .CardChargeCommission(payload)
      .subscribe((result: any) => {
        if (result) {
          console.log(result);
          this.rowData = result;

          this.rowData.forEach((e: any) => {
            this.total = this.total + e.commAmount;
          });
        }
      });
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }
}
