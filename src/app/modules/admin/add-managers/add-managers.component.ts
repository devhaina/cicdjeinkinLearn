import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-add-managers',
  templateUrl: './add-managers.component.html',
  styleUrls: ['./add-managers.component.css']
})
export class AddManagersComponent {
  submitted: any;
  submittedSave: any;
  formGroup!: FormGroup;
  formGroupSave!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  isShow: boolean = false;
  userSearchResult: any;
  masterData = { id: 0, status: '', listfor: 1 };
  statusList: any;
  isEdit: boolean;
  userId: any;
  userGroup: any;
  components: { actionItemsAgGrid: typeof ActionItemsAgGridComponent; };
  States: any;
  selectedStateId: any = [];
  managerDetail: any;
  Regions: any;
  userType: any = '4';

  constructor(private formBuilder: FormBuilder, private partnerService: PartnerService,
    private toastr: ToastrService, private commonService: CommonService) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      userType: ['', [Validators.required]],
      userCode: [''],
      status: [''],
    });
    this.formGroupSave = this.formBuilder.group({
      userType: ['', [Validators.required]],
      userCode: ['', [Validators.required, Validators.minLength(3)]],
      userName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.pattern(environment.regex.email)]],
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone)]],
      status: ['', [Validators.required]],
      reason: ['', [Validators.required]]
    });
    this.columnDefs = [{
      headerName: "Action", field: "userCode", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
        onClick: this.openActionItems.bind(this), label: 'UserList'
      }
    },
    { headerName: "UserCode", field: "userCode" },
    { headerName: "UserName", field: "userName" },
    { headerName: "Email", field: "email" },
    { headerName: "Mobile", field: "mobile" },
    { headerName: "Status", field: "statusName" },
    { headerName: "Reason", field: "reasons", tooltipField: 'reason' },
    { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
    { headerName: "Created By", field: "createdBy" },
    { headerName: "Modified On", field: "lastModifiedOn", valueFormatter: this.commonService.dateFormatter },
    { headerName: "Modified By", field: "lastModifiedBy" }
    ];
    this.f['userType'].setValue('4');
    this.fs['userType'].setValue('4');
    this.f['status'].setValue('');
    this.fs['status'].setValue('');
    this.getStateRegion(1);
  }

  get f() {
    return this.formGroup.controls;
  }

  get fs() {
    return this.formGroupSave.controls;
  }

  search() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }

    this.partnerService.userList(0, this.f['userCode'].value.trim(), this.f['userType'].value, 0, this.f['status'].value).subscribe((result: any) => {
      if (result) {
        this.rowData = result;
      }
      else {
        this.toastr.warning('Invalid UserCode or Not Found.');
      }
    })
  }

  showDetailsForm() {
    this.isShow = !this.isShow;
    this.isEdit = false;
    this.userId = 0;
    this.submittedSave = false;
    this.formGroupSave.reset();
    this.fs['userType'].enable();
    if(this.f['userType'].value == '4'){
      this.fs['userType'].setValue('4');
    }else if(this.f['userType'].value == '6'){
      this.fs['userType'].setValue('6');
    }
    this.fs['status'].setValue('');
    this.selectedStateId = [];
    this.States.map((obj: any) => {
      obj.checked = false;
      return obj;
    });
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  openActionItems(data: any, action?: any) {
    this.isEdit = true;
    this.isShow = !this.isShow;
    this.managerDetail = data.rowData;
    this.fs['userType'].setValue(data.rowData.userType);
    this.fs['userType'].disable();
    this.fs['userCode'].setValue(data.rowData.userCode);
    this.fs['userName'].setValue(data.rowData.userName);
    this.fs['email'].setValue(data.rowData.email);
    this.fs['mobile'].setValue(data.rowData.mobile);
    this.fs['status'].setValue(data.rowData.status);
    this.fs['reason'].setValue(data.rowData.reasons);
    this.getSelectedState(this.managerDetail.userId);
  }

  getStateRegion(userType:any) {
    this.masterData.listfor = userType;
    this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
      if (result) {
        this.States = result;
        this.States.map((obj: any) => {
          obj.checked = false;
          obj.Id = obj.stateId || obj.regionId;
          obj.Name = obj.stateName || obj.regionName;
          return obj;
        });
      }
    })
  }

  AddNew() {
    this.submittedSave = true;
    if (this.formGroupSave.invalid || this.selectedStateId.length == 0) {
      return false;
    }
    const payload = {
      "userCode": this.fs['userCode'].value.toUpperCase(),
      "userId": this.isEdit == true ? this.managerDetail.userId : 0,
      "userType": this.fs['userType'].value,
      "userName": this.fs['userName'].value,
      "password": "",
      "parentId": 0,
      "email": this.fs['email'].value,
      "mobile": this.fs['mobile'].value,
      "stateIds": this.selectedStateId.join(", ").toString(),
      "status": this.fs['status'].value,
      "reqType": this.isEdit == true ? 'U' : 'A',
      "reason": this.fs['reason'].value,
      "userBy": this.currentUser.userCode.toUpperCase()
    }
    this.partnerService.addModifyManagers(payload).subscribe((reponse: any) => {
      if (reponse != null) {
        this.toastr.success(reponse.responseMessage);
        this.search();
        if(this.f['userType'].value == '4'){
          this.getStateRegion(1);
        }else if(this.f['userType'].value == '6'){
          this.getStateRegion(14);
        }
        this.isShow = !this.isShow;
      }
    })
  }

  selectState(event: any) {
    if (event.target.checked) {
      this.selectedStateId.push(event.target.value);
    } else {
      const index = this.selectedStateId.indexOf(event.target.value, 0);
      if (index > -1) {
        this.selectedStateId.splice(index, 1);
      }
    }
  }
  getSelectedState(asmId: any) {
    const payload = {
      "stateId": 0,
      "asmId": asmId,
    }
    this.partnerService.listStateMappedToMgr(payload).subscribe((res: any) => {
      if (res.length > 0) {
        if(this.f['userType'].value == '4'){
          res.filter((x: any) => x.stateId).forEach((element: any) => {
            this.selectedStateId.push(element.stateId);
          });
          this.selectedStateId.forEach((element: any) => {
            this.States.filter((x: any) => x.stateId == element).map((obj: any) => {
              obj.checked = true;
              return obj;
            });
          });
        }else if(this.f['userType'].value == '6'){
          res.filter((x: any) => x.regionId).forEach((element: any) => {
            this.selectedStateId.push(element.regionId);
          });
          this.selectedStateId.forEach((element: any) => {
            this.States.filter((x: any) => x.regionId == element).map((obj: any) => {
              obj.checked = true;
              return obj;
            });
          });
        }
      }
    })
  }

  getStateRegionList(event:any){
    this.userType = event.target.value;
    this.fs['userType'].setValue(this.userType);
    this.fs['userType'].updateValueAndValidity();
    var listFor = event.target.value == '4' ? 1 : 14; 
      this.getStateRegion(listFor);
  }
}
