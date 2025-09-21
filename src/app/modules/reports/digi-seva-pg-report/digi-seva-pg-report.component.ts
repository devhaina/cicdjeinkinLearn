import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { PgCommissionSetupService } from 'src/app/core/services/pg-commission-setup/pg-commission-setup.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-digi-seva-pg-report',
  templateUrl: './digi-seva-pg-report.component.html',
  styleUrls: ['./digi-seva-pg-report.component.css']
})
export class DigiSevaPgReportComponent {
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
    private formBuilder: FormBuilder, private commonService: CommonService,
    private reportService: ReportsService,
    private commissionsrvc: PgCommissionSetupService,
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
      serviceId:['']
    });

    this.getPGServiceList();

    this.total = 0;
    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
    if (this.currentUser.userType !== 0) {
      this.f['userCode'].setValue(this.currentUser.userCode.toUpperCase());
      this.f['userCode'].disable();
      this.f['userCode'].updateValueAndValidity();
    }

    this.columnDefs = [
      { headerName: "Created On", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Topup Id", field: "topupId" },
      { headerName: "Partner Code", field: "userCode" },
      { headerName: "Service Name", field: "serviceName" },
      { headerName: "Amount", field: "amount" },
      { headerName: "Charge", field: "charge" },
      { headerName: "Status", field: "statusName", cellRenderer: this.commonService.getStatusIcon },
      { headerName: "PaymentId", field: "tranRef"},
      { headerName: "OrderId", field: "orderId"},
      { headerName: "CardLast4", field: "cardLast4" },
      { headerName: "CardHolderName", field: "cardHolderName" },
      { headerName: "BankName", field: "bankName" },
      { headerName: "CardType", field: "cardType" },
      { headerName: "UTR", field: "utr" },
      { headerName: "Partner Name", field: "userName" },
      { headerName: "Email/Mobile", field: "emailMobile" },
      { headerName: "Description", field: "description", tooltipField: "description" }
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
      "status": this.f['status'].value,
      "beneficiarybank": '',
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value),
      "serviceId": this.f["serviceId"].value
    }
    this.reportService.digiSevaPgReport(payload).subscribe((result: any) => {
      if (result) {
        this.rowData = result;
        this.total = 0;
        this.rowData.forEach((e: any) => {
          this.total = this.total + (e.amount);
        });
      }
    })
  }

  getPGServiceList() {
    this.commissionsrvc.getPGServiceList().subscribe((result: any) => {
      if (result.status) {
        this.pgServiceList = result.data;
      } else {
        this.toastr.error(result.message)
      }
    });
  }
}
