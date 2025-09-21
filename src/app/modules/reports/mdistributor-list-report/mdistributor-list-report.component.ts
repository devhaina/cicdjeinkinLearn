import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';

@Component({
  selector: 'app-mdistributor-list-report',
  templateUrl: './mdistributor-list-report.component.html',
  styleUrls: ['./mdistributor-list-report.component.css']
})
export class MDistributorListReportComponent {
  formGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  submitted = false;
  dateInvalid: boolean = false;
  status: any;
  userType: number;
  parentId:number;
  sparentId:number;
  total : number;
  constructor(
    private formBuilder: FormBuilder, 
    private commonService: CommonService,
    private reportService: ReportsService,

    private toastr: ToastrService) {

  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      userCode: ['', [Validators.required, Validators.minLength(3)]],
      status: [''],
      userType: [0],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
    });    

    this.total =0;
    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
    if (this.currentUser.userType !== 0) {
      this.f['userCode'].setValue(this.currentUser.userCode.toUpperCase());   
      this.f['userCode'].updateValueAndValidity(); 
    }   

    this.columnDefs = [
      { headerName: "Partner Code", field: "userCode", width: 160 },
      { headerName: "Partner Name", field: "userName", width: 160 },
      { headerName: "Date Of Birth", field: "dateOfBirth", width: 167 },
      { headerName: "Status", field: "statusName", width: 120 },
      { headerName: "PanCard", field: "panCard", width: 160 },
      { headerName: "AadharNo", field: "aadharNo", width: 120 },
      { headerName: "GST #", field: "gSTNumber", width: 160 },
      { headerName: "Comm. Type", field: "CommTypeName", width: 160 }
    ];
    
    this.f['status'].setValue('P');
    this.defaultColDef = {
      sortable: true,
      filter: true,
    };
  }

  get f() {
    return this.formGroup.controls;
  }

  selectUserType(event: any) {
    this.f['userCode'].setValue('');
    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['status'].setValue('P');
  }

  searchPartnerReport() {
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

    if((this.currentUser.userType == 1) && (this.f['userType'].value == 2)){
      this.parentId =this.currentUser.userId;
      this.sparentId = 0;
    }else if((this.currentUser.userType == 1) && (this.f['userType'].value == 3)){
      this.parentId =0;
      this.sparentId = this.currentUser.userId;
    }else if((this.currentUser.userType == 2) && (this.f['userType'].value == 3)){
      this.parentId =this.currentUser.userId;
      this.sparentId = 0;
    }else {
      this.parentId =0;
      this.sparentId = 0;
    }

    const list = {
      "partnerId": 0,
      "userCode": this.currentUser.userType == 0 ? this.f['userCode'].value.toUpperCase() : this.currentUser.userCode.toUpperCase(),
      "userType": this.f['userType'].value,      
      "parentId": this.parentId,
      "sParentId": this.sparentId,
      "status": this.f['status'].value,
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value)
    }
    this.reportService.searchPartnerSummaryReport(list).subscribe((result: any) => {
      if (result) {
        this.rowData = result;

        this.rowData.forEach ((e: any) => {
          this.total = this.total + 1;
        });
      }
    })

  }
}