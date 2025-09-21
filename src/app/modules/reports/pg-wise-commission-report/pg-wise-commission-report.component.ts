import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-pg-wise-commission-report',
  templateUrl: './pg-wise-commission-report.component.html',
  styleUrls: ['./pg-wise-commission-report.component.css'],
})
export class PgWiseCommissionReportComponent {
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
      rUserCode: [
        this.currentUser.userType != 0 ? this.currentUser.userCode : null,
      ],
      userCode: [null],
      startDate: [null, [Validators.required]],
      endDate: [null, [Validators.required]],
      isAdmin: [
        this.currentUser.userType == 0 ? true : false,
        [Validators.required],
      ],
      userType: [this.currentUser.userType, [Validators.required]],
    });

    this.total = 0;
    this.f['startDate'].setValue(
      this.commonService.getDateForCalender(new Date())
    );
    this.f['endDate'].setValue(
      this.commonService.getDateForCalender(new Date())
    );

    this.columnDefs = [
      { headerName: 'Partner Code', field: 'partnerCode' },
      { headerName: 'Partner Name', field: 'partnerName' },
      { headerName: 'Distributor Code', field: 'distributorCode' },
      { headerName: 'Distributor Name', field: 'distributorName' },
      { headerName: 'Master Dsstributor Code', field: 'mdpCode' },
      { headerName: 'Master Dsstributor Name ', field: 'mdpName' },
      { headerName: 'Agency', field: 'agencyName' },
      { headerName: 'NO of Trax', field: 'noOfTransaction' },
      { headerName: 'Trax. Amount', field: 'transactionAmount' },
      { headerName: 'Trax. Charge', field: 'transactionCharge' },
      { headerName: 'DP Comm. Amount', field: 'dpCommission' },
      { headerName: 'MDP Comm. Amount', field: 'mdpCommission' },
    ];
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
    debugger;
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }
    // if (!this.commonService.fromDateShouldSmallToToDate(this.f['fromDate'].value, this.f['toDate'].value)) {
    //   this.toastr.warning('To Date cannot be less than From Date.');
    //   return false;
    // } else {
    //   this.dateInvalid = false;
    // }
    const formValue = this.formGroup.value;

    const payload = {
      StartDate: this.toFullDateTimeString(formValue.startDate),
      EndDate: this.toFullDateTimeString(formValue.endDate, true),
      userCode: formValue.userCode === '' ? null : formValue.userCode,
      IsAdmin: formValue.isAdmin,
      UserType :formValue.userType,
      RUserCode: formValue.rUserCode
    };

    console.log('Request to send:', payload);

    this.reportService.pgWiseMDPCommission(payload).subscribe((result) => {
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
