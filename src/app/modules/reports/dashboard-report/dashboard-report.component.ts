import { Component, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import { environment } from 'src/environments/environment';
import { DistributorDashboardComponent } from '../../dashboard/distributor-dashboard/distributor-dashboard.component';
import { PartnerDashboardComponent } from '../../dashboard/partner-dashboard/partner-dashboard.component';
import { PartnerService } from 'src/app/core/services/partner.service';
import * as moment from 'moment';


@Component({
  selector: 'app-dashboard-report',
  templateUrl: './dashboard-report.component.html',
  styleUrls: ['./dashboard-report.component.css']
})
export class DashboardReportComponent {
    formGroup!: FormGroup;
  currentUser: any;
  submitted = false;
  dateInvalid: boolean = false;
  userSearchResult: any;
  total = 0;
  parentName: string;
  constructor(
    private partnersrvc: PartnerService,
    private formBuilder: FormBuilder, private commonService: CommonService,
    private reportService: ReportsService,

    private toastr: ToastrService) {

  }
  @ViewChild('dashboardRef') distributorDashboardComponent!: DistributorDashboardComponent;
  @ViewChild('dashboardRef2') partnerDashboardComponent!: PartnerDashboardComponent;
  showDashboard: boolean = false;

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
    //   tranId: ['',[Validators.pattern(environment.regex.numberOnly)]],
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
  }

  get f() {
    return this.formGroup.controls;
  }

  getUserProfileDetails(userCode: string, callback: () => void) {
  this.partnersrvc.getPartnerDetail(userCode).subscribe((response: any) => {
    if (response) {
      this.userSearchResult = response[0];
      callback(); // safely invoke further logic
    }
  });
}

        

  searchPartnerDashboard() {
  this.submitted = true;
  if (this.formGroup.invalid) return;

  const userCode = this.f['userCode'].value.toUpperCase();
  const userType = +this.f['userType'].value;
  const toDateObj = this.f['toDate'].value;
  const tDate = `${String(toDateObj.day).padStart(2, '0')}/${String(toDateObj.month).padStart(2, '0')}/${toDateObj.year}`;
  const toDate = moment(tDate, 'DD/MM/YYYY').format('DD/MM/YYYY');
  const fromDateObj = this.f['fromDate'].value;
  const fDate = `${String(fromDateObj.day).padStart(2, '0')}/${String(fromDateObj.month).padStart(2, '0')}/${fromDateObj.year}`;
  const fromDate = moment(fDate, 'DD/MM/YYYY').format('DD/MM/YYYY');
    const partnerId = 0;

  let prefix = '';
  switch (userType) {
    case 1: prefix = 'MDP'; this.parentName = 'Master Distributor'; break;
    case 2: prefix = 'SDP'; this.parentName = 'Distributor'; break;
    case 3: prefix = 'POS'; this.parentName = 'Partner'; break;
  }

  if (!userCode.startsWith(prefix)) {
    this.toastr.error(`User code must start with ${prefix} for the selected user type.`, 'Validation Error');
    return;
  }

  this.getUserProfileDetails(userCode, () => {
    this.showDashboard = true;

    setTimeout(() => {
      if (userType === 3) {
        this.partnerDashboardComponent.updateDashboardInputsAndLoad(userCode, userType, toDate, fromDate, partnerId);
      } else if (userType === 1 || userType === 2) {
        this.distributorDashboardComponent.updateDashboardInputsAndLoad(userCode, userType, toDate, fromDate, partnerId);
      }
    });
  });
}


    numberOnly(event: any): boolean {
        return this.commonService.numberOnly(event);
    }
}
