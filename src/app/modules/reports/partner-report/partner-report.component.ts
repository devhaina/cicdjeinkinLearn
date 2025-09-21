import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
@Component({
  selector: 'app-partner-report',
  templateUrl: './partner-report.component.html',
  styleUrls: ['./partner-report.component.css']
})
export class PartnerReportComponent {
  formGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  submitted = false;
  parentId: number;
  pparentId: number;
  countPartner: number = 0;
  columnDefsMDP: any;
  columnDefsSDP: any;
  requestFor: any;
  columnDefsPOS: ({ headerName: string; field: string; width: number; valueFormatter?: undefined; } | { headerName: string; field: string; width: number; valueFormatter: (params: any, format?: any) => string; })[];

  constructor(
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private reportService: ReportsService) {
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      userCode: [''],
      reportFor: [0, [Validators.required]],
      status: ['']
    });


    this.columnDefsPOS = [
      { headerName: "Partner Code", field: "partnerCode", width: 160 },
      { headerName: "Partner Name", field: "partnerName", width: 160 },
      { headerName: "Mobile", field: "mobile", width: 160 },
      { headerName: "Distributor Code", field: "parentCode", width: 160 },
      { headerName: "Distributor Name", field: "parentName", width: 160 },
      { headerName: "Sup. Distributor Code", field: "pParentCode", width: 160 },
      { headerName: "Sup. Distributor Name", field: "pParentName", width: 160 },
      { headerName: "ASM Code", field: "asmCode", width: 160 },
      { headerName: "ASM Name", field: "asmName", width: 160 },
      { headerName: "Father Name", field: "fatherName", width: 167 },
      { headerName: "Date of Birth", field: "dateOfBirth", width: 160, valueFormatter: this.commonService.dateFormatter },
      { headerName: "Gender", field: "gender", width: 120 },
      ...(this.currentUser.userType === 0 ? [
    { headerName: "PanCard", field: "pancard", width: 160 },
      { headerName: "Aadhar", field: "aadharNo", width: 160 }
  ] : []),
      
      { headerName: "GST Number", field: "gSTNumber", width: 160 },
      { headerName: "Avail. Balance", field: "availBal", width: 160 },
      { headerName: "Status", field: "statusName", width: 160 },
      { headerName: "Ekyc Status", field: "ekycStatus", width: 160 },
      { headerName: "Commission Category", field: "CommTypeName", width: 160 },
      { headerName: "Comm. Name", field: "compName", width: 160 },
      { headerName: "Comm. Address", field: "compAddr", width: 160 },
      { headerName: "Comm. City", field: "compCity", width: 160 },
      { headerName: "Comm. District", field: "compDistName", width: 160 },
      { headerName: "Comm. StateName", field: "compStateName", width: 160 },
      { headerName: "Comm. Pincode", field: "compPincode", width: 160 },
      { headerName: "Res. Address", field: "resiAddr", width: 160 },
      { headerName: "Res. City", field: "resiCity", width: 160 },
      { headerName: "Res. District", field: "resiDistName", width: 160 },
      { headerName: "Res. State", field: "stateName", width: 160 },
      { headerName: "Res. Pincode", field: "resiPincode", width: 160 }
    ];

    this.columnDefsMDP = [
      { headerName: "Partner Code", field: "partnerCode", width: 160 },
      { headerName: "Partner Name", field: "partnerName", width: 160 },
      { headerName: "Mobile", field: "mobile", width: 160 },
      { headerName: "ASM Code", field: "asmCode", width: 160 },
      { headerName: "ASM Name", field: "asmName", width: 160 },
      { headerName: "Father Name", field: "fatherName", width: 167 },
      { headerName: "Date of Birth", field: "dateOfBirth", width: 160, valueFormatter: this.commonService.dateFormatter },
      { headerName: "Gender", field: "gender", width: 120 },
      ...(this.currentUser.userType === 0 ? [
    { headerName: "PanCard", field: "pancard", width: 160 },
      { headerName: "Aadhar", field: "aadharNo", width: 160 }
  ] : []),
      { headerName: "GST Number", field: "gSTNumber", width: 160 },
      { headerName: "Avail. Balance", field: "availBal", width: 160 },
      { headerName: "Status", field: "statusName", width: 160 },
      { headerName: "Ekyc Status", field: "ekycStatus", width: 160 },
      { headerName: "Commission Category", field: "CommTypeName", width: 160 },
      { headerName: "Comm. Name", field: "compName", width: 160 },
      { headerName: "Comm. Address", field: "compAddr", width: 160 },
      { headerName: "Comm. City", field: "compCity", width: 160 },
      { headerName: "Comm. District", field: "compDistName", width: 160 },
      { headerName: "Comm. StateName", field: "compStateName", width: 160 },
      { headerName: "Comm. Pincode", field: "compPincode", width: 160 },
      { headerName: "Res. Address", field: "resiAddr", width: 160 },
      { headerName: "Res. City", field: "resiCity", width: 160 },
      { headerName: "Res. District", field: "resiDistName", width: 160 },
      { headerName: "Res. State", field: "stateName", width: 160 },
      { headerName: "Res. Pincode", field: "resiPincode", width: 160 }
    ];

    this.columnDefsSDP = [
      { headerName: "Partner Code", field: "partnerCode", width: 160 },
      { headerName: "Partner Name", field: "partnerName", width: 160 },
      { headerName: "Mobile", field: "mobile", width: 160 },
      { headerName: "Sup. Distributor Code", field: "parentCode", width: 160 },
      { headerName: "Sup. Distributor Name", field: "parentName", width: 160 },
      { headerName: "ASM Code", field: "asmCode", width: 160 },
      { headerName: "ASM Name", field: "asmName", width: 160 },
      { headerName: "Father Name", field: "fatherName", width: 167 },
      { headerName: "Date of Birth", field: "dateOfBirth", width: 160, valueFormatter: this.commonService.dateFormatter },
      { headerName: "Gender", field: "gender", width: 120 },
      ...(this.currentUser.userType === 0 ? [
    { headerName: "PanCard", field: "pancard", width: 160 },
      { headerName: "Aadhar", field: "aadharNo", width: 160 }
  ] : []),
      { headerName: "GST Number", field: "gSTNumber", width: 160 },
      { headerName: "Avail. Balance", field: "availBal", width: 160 },
      { headerName: "Status", field: "statusName", width: 160 },
      { headerName: "Ekyc Status", field: "ekycStatus", width: 160 },
      { headerName: "Commission Category", field: "CommTypeName", width: 160 },
      { headerName: "Comm. Name", field: "compName", width: 160 },
      { headerName: "Comm. Address", field: "compAddr", width: 160 },
      { headerName: "Comm. City", field: "compCity", width: 160 },
      { headerName: "Comm. District", field: "compDistName", width: 160 },
      { headerName: "Comm. StateName", field: "compStateName", width: 160 },
      { headerName: "Comm. Pincode", field: "compPincode", width: 160 },
      { headerName: "Res. Address", field: "resiAddr", width: 160 },
      { headerName: "Res. City", field: "resiCity", width: 160 },
      { headerName: "Res. District", field: "resiDistName", width: 160 },
      { headerName: "Res. State", field: "stateName", width: 160 },
      { headerName: "Res. Pincode", field: "resiPincode", width: 160 }
    ];

    this.f['status'].setValue('');
  }


  get f() {
    return this.formGroup.controls;
  }

  searchPartnerReport() {
    this.submitted = true;
    if ((this.formGroup.invalid) || (this.f['reportFor'].value == 0)) {
      return false;
    }

    const payload = {
      "reportFor": this.f['reportFor'].value,
      "partnerCode": this.f['userCode'].value.toUpperCase(),
      "parentId": (this.currentUser.userType == 2 ? this.currentUser.userId : 0),
      "pParentId": (this.currentUser.userType == 1 ? this.currentUser.userId : 0),
      "asmCode": (this.currentUser.userType == 4 ? this.currentUser.userCode : ''),
      "status": this.f['status'].value,
      "ReqByUserType": this.currentUser.userType
    }

    this.reportService.searchPartnerReport(payload).subscribe((result: any) => {
      if (result) {
        if (this.f['reportFor'].value == '1') {
          this.columnDefs = this.columnDefsMDP;
        } else if (this.f['reportFor'].value == '2') {
          this.columnDefs = this.columnDefsSDP;
        } else {
          this.columnDefs = this.columnDefsPOS;
        }
        this.rowData = result;
        this.rowData.forEach((e: any) => {
          this.countPartner = this.countPartner + 1;
        });
      }
    })
  }
}
