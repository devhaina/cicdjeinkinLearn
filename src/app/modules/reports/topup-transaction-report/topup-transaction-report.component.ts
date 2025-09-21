import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { PgCommissionSetupService } from 'src/app/core/services/pg-commission-setup/pg-commission-setup.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-topup-transaction-report',
  templateUrl: './topup-transaction-report.component.html',
  styleUrls: ['./topup-transaction-report.component.css'],
})
export class TopupTransactionReportComponent {
  formGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  submitted = false;
  dateInvalid: boolean = false;
  total: number = 0;
  pgServiceList: any;
  constructor(
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private reportService: ReportsService,
    private toastr: ToastrService,
    private commissionsrvc: PgCommissionSetupService,
  ) {}

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      transactionId: [''],
      userCode: [''],
      status: [''],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
      serviceId: [],
    });
    this.getPGServiceList();
    this.total = 0;
    this.f['fromDate'].setValue(
      this.commonService.getDateForCalender(new Date())
    );
    this.f['toDate'].setValue(
      this.commonService.getDateForCalender(new Date())
    );
    if (this.currentUser.userType !== 0) {
      this.f['userCode'].setValue(this.currentUser.userCode.toUpperCase());
      this.f['userCode'].disable();
      this.f['userCode'].updateValueAndValidity();
    }

   
    this.columnDefs = [
      { headerName: 'Transaction Id', field: 'tranId' },
      { headerName: 'Partner Code', field: 'partnerCode' },
      { headerName: 'Partner Name', field: 'partnerName' },
      { headerName: 'Service Name', field: 'serviceName' },
      { headerName: 'Amount', field: 'tranAmount' },
      { headerName: 'Tranfee', field: 'tranfee' },
      {
        headerName: 'Status',
        field: 'statusName',
        cellRenderer: this.commonService.getStatusIcon,
      },
      { headerName: 'TranDesc',  field: 'tranDesc' },
      { headerName: 'TranReference', field: 'tranReference'  },
      { headerName: 'TranReference1', field: 'tranReference1' },
      { headerName: 'RefundAmount',  field: 'refundAmount'  },
      {
        headerName: 'TranDate',
        field: 'tranDate',
        valueFormatter: (params: any) => {
          return this.commonService.dateFormatter(params, 'D');
        },
      },
        {
        headerName: 'RefundDate',
        field: 'refundDate',
        valueFormatter: (params: any) => {
          return this.commonService.dateFormatter(params, 'D');
        },
      },
       {
        headerName: 'RefundBy',
        field: 'refundBy', 
      },
      { headerName: 'TranType.', field: 'tranType' },
      {
        headerName: 'RefundBy',
        field: 'refundBy', 
      },
      { headerName: 'Udf1', field: 'udf1' },
      { headerName: 'Udf2', field: 'udf2' },
      { headerName: 'Udf3', field: 'udf3' },
      { headerName: 'Udf4', field: 'udf4' },
      { headerName: 'Udf5', field: 'udf5' },
      { headerName: 'Udf6', field: 'udf6' },
      // {
      //   headerName: 'Created On',
      //   field: 'createdOn',
      //   valueFormatter: this.commonService.dateFormatter,
      // },
      
    ];
  }

  get f() {
    return this.formGroup.controls;
  }
  getPGServiceList() {
    this.commissionsrvc.getPGServiceList().subscribe((result: any) => {
      if (result.status) {
        this.pgServiceList = result.data;
      } else {
        this.toastr.error(result.message);
      }
    });
  }

  searchTransfer() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }
    if (
      !this.commonService.fromDateShouldSmallToToDate(
        this.f['fromDate'].value,
        this.f['toDate'].value
      )
    ) {
      this.toastr.warning('To Date cannot be less than From Date.');
      return false;
    } else {
      this.dateInvalid = false;
    }
    const payload = {
      transactionId: this.f['transactionId'].value || 0,
      userCode:
        this.currentUser.userType == 0
          ? this.f['userCode'].value.toUpperCase()
          : this.currentUser.userCode.toUpperCase(),
      partnerId: 0,
      status: this.f['status'].value,
      beneficiarybank: '',
      fromDate: this.commonService.getDateFormat(this.f['fromDate'].value),
      toDate: this.commonService.getDateFormat(this.f['toDate'].value),
      serviceId: this.f['serviceId'].value,
    };
    
    this.reportService.searchPartnerTransactionReport(payload).subscribe((result: any) => {
      if (result) {
        this.rowData = result;
        console.log(this.rowData);
        this.total = 0;
        this.rowData.forEach((e: any) => {
          this.total = this.total + e.tranAmount;
        });
        console.log(this.total);
      }
    });
  }
}
