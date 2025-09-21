import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import printJS from 'print-js';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';

@Component({
  selector: 'app-transaction-print-report',
  templateUrl: './transaction-print-report.component.html',
  styleUrls: ['./transaction-print-report.component.css']
})
export class TransactionPrintReportComponent {
  formGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  submitted = false;
  dateInvalid: boolean = false;
  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService,
    private reportService: ReportsService,
    private activeModalNGB: NgbActiveModal,
    private toastr: ToastrService) {

  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      partnerId: [''],
      userCode: [''],
      serviceId: [''],
      agencyId: [''],
      tranIds: [''],
    });


    // if (this.currentUser.userType !== 0) {
    //   this.f['userCode'].setValue(this.currentUser.userCode.toUpperCase());
    //   this.f['userCode'].disable();
    // } else {
    //   this.f['userCode'].setValidators([Validators.required]);
    // }
    // this.f['userCode'].updateValueAndValidity(); 
    this.searchTransactionSlipPrint();
    this.columnDefs = [
      { headerName: "Transaction Id", field: "tranId", width: 120 },
      { headerName: "Partner Code", field: "userCode", width: 160 },
      { headerName: "Partner Name", field: "userName", width: 160 },
      { headerName: "Service", field: "serviceName", width: 160 },
      { headerName: "Ref. No.", field: "tranReference", width: 160 },
      { headerName: "Ledger Type", field: "ledgerTypeName", width: 160 },
      { headerName: "Transaction Date", field: "tranDate", width: 150, valueFormatter: this.commonService.dateFormatter },
      { headerName: "Amount", field: "tranAmount", width: 160 },
      { headerName: "Fee", field: "tranFee", width: 160 },
      { headerName: "Status", field: "statusName", width: 160 },
      { headerName: "Detail1", field: "udf1", width: 160 },
      { headerName: "Detail2", field: "udf2", width: 160 },
      { headerName: "Detail3", field: "udf3", width: 160 },
      { headerName: "Detail4", field: "udf4", width: 160 },
      { headerName: "Detail5", field: "udf5", width: 160 },
      { headerName: "Detail6", field: "udf6", width: 160 },
      { headerName: "Reason", field: "reason", width: 167 }
    ];

    this.defaultColDef = {
      sortable: true,
      filter: true,
    };
  }

  get f() {
    return this.formGroup.controls;
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }

  PrintDiv(elementId: any) {
    printJS({ printable: elementId, type: 'html', base64: false, targetStyles: ['*'] });
  }

  searchTransactionSlipPrint() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }

    const tranPrintReport = {
      "partnerId": 4,
      // "userCode": this.f['userCode'].value ||'',
      "serviceId": 0,
      "agencyId": 0,
      // "TranIds": this.f['tranIds'].value
      "TranIds": 5
    }

    this.reportService.searchTransactionSlipPrint(tranPrintReport).subscribe((result: any) => {
      if (result) {

        this.rowData = result[0];
      }
    })
  }
}
