import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-change-partner-parent',
  templateUrl: './change-partner-parent.component.html',
  styleUrls: ['./change-partner-parent.component.css']
})
export class ChangePartnerParentComponent {
  formGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  submitted = false;
  dateInvalid: boolean = false;
  total = 0;
  partnerDetails: any = [];
  formGroupSave: FormGroup;
  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService,
    private partnersrvc: PartnerService, private toastr: ToastrService) {

  }
  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      userType: ['3', [Validators.required]],
      userCode: ['', [Validators.required]]
    });
    this.formGroupSave = this.formBuilder.group({
      newParentCode: ['SDP', [Validators.required]],
      reason: ['']
    });
  }

  get f() {
    return this.formGroup.controls;
  }

  get fs() {
    return this.formGroupSave.controls;
  }

  changeUserType(userType: any) {
    if (userType.currentTarget.value == 2) {
      this.fs['newParentCode'].setValue('MDP');
    } else {
      this.fs['newParentCode'].setValue('SDP');
    }
    this.partnerDetails = [];
    this.f['userCode'].setValue('');
    this.submitted = false;
  }

  searchPartnerDetail() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }

    const payload = {
      "partnerId": 0,
      "userCode": (this.f['userCode'].value).toUpperCase(),
      "parentId": 0,
      "fromDate": '',
      "toDate": '',
      "status": '',
      "autoId": 0,
      "mdParentId": 0,
      "userType": this.f['userType'].value,
      "reqType": "D"
    }
    this.partnersrvc.searchPartnerDetail(payload).subscribe((response: any) => {
      if (response.length > 0) {
        this.partnerDetails = response;
        this.submitted = false;
      } else {
        this.toastr.warning("No Record found or Invalid parent code");
      }
    })
  }


  changeParent() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }

    if (this.fs['newParentCode'].value.length <= 6) {
      this.toastr.warning("Invalid parent code");
      return false;
    }

    const payload =
    {
      "userCode": (this.f['userCode'].value).toUpperCase(),
      "userType": this.f['userType'].value,
      "parentCode": (this.fs['newParentCode'].value).toUpperCase(),
      "remarks": this.fs['reason'].value,
      "userBy": this.currentUser.userCode.toUpperCase()
    }

    this.partnersrvc.changePartnerParent(payload).subscribe((response: any) => {
      if (response) {
        this.toastr.success(response.responseMessage);
        this.submitted = false;
        this.searchPartnerDetail();
        this.formGroupSave.reset();
      }
    })
  }

  cancel() {
    this.formGroup.reset();
    this.formGroupSave.reset();
    this.submitted = false;
    this.partnerDetails = [];
    this.f['userType'].setValue('3');
    this.fs['newParentCode'].setValue('SDP');
  }
}
