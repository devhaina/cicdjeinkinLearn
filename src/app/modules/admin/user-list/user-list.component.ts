import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent {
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
  masterData = { id: 1, status: '', listfor: 8 };
  statusList: any;
  isEdit: boolean;
  userId: any;
  userGroup: any;
  components: { actionItemsAgGrid: typeof ActionItemsAgGridComponent; };

  constructor(private formBuilder: FormBuilder, private partnerService: PartnerService,
    private toastr: ToastrService, private commonService: CommonService) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      userType: [''],
      userCode: [''],
      status: [''],
    });

    this.formGroupSave = this.formBuilder.group({
      groupName: ['', [Validators.required]],
      userCode: ['', [Validators.required, Validators.minLength(3)]],
      userName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.pattern(environment.regex.email)]],
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone)]],
      reason: [''],
      status: ['', [Validators.required]],
      isMobileApp: ['', [Validators.required]]
    });

    this.f['userType'].setValue('0');
    this.f['status'].setValue('');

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
    { headerName: "Created By", field: "createdBy" }
    ];

    this.getStatusList();
  }

  get f() {
    return this.formGroup.controls;
  }

  get fs() {
    return this.formGroupSave.controls;
  }

  getStatusList() {
    this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
      if (result) {
        this.statusList = result;
      }
    })
  }

  getUserGroup(userId: any) {
    this.partnerService.userGroupList(userId, "").subscribe((result: any) => {
      if (result) {
        this.fs['groupName'].setValue(result[0].groupCode);
        this.fs['groupName'].disable();
      }
    })
  }

  showDetailsForm() {
    this.isShow = !this.isShow;
    this.isEdit = false;
    this.userId = 0;
    this.submittedSave = false;
    this.fs['groupName'].enable();
    this.formGroupSave.reset();
    this.fs['groupName'].setValue('');
    this.fs['status'].setValue('');
    this.fs['isMobileApp'].setValue('Y');
  }

  searchUserList() {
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

  saveUserList() {
     
    this.submittedSave = true;
    if (this.formGroupSave.invalid) {
      return false;
    }

    const payload = {
      "userId": this.isEdit == true ? this.userId : 0,
      "userCode": this.fs['userCode'].value.trim().toUpperCase(),
      "password": "ABC",
      "userName": this.fs['userName'].value,
      "userType": 0,
      "userGroup": this.fs['groupName'].value,
      "email": this.fs['email'].value,
      "mobile": this.fs['mobile'].value,
      "status": this.fs['status'].value,
      "reasons": this.fs['reason'].value,
      "isAppEnabled": true,
      "userBy": this.currentUser.userCode.toUpperCase(),
      "sessionId": 0
    }
    if(!this.isEdit){
      this.partnerService.userAdd(payload).subscribe((response: any) => {
        if (response.responseCode == '00') {
          this.toastr.success(response.responseMessage);
          this.showDetailsForm();
          this.formGroupSave.reset();
          this.searchUserList();
        }
      });
    }else{
      this.partnerService.userModify(payload).subscribe((response: any) => {
        if (response.responseCode == '00') {
          this.toastr.success(response.responseMessage);
          this.showDetailsForm();
          this.formGroupSave.reset();
          this.searchUserList();
        }
      });
    }
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  async openActionItems(data: any, action?: any) {
    if (this.currentUser.userId == data.rowData.userId) {
      this.toastr.warning('Self User can not be modified.');
      return false;
    }

    this.showDetailsForm();

    this.isEdit = true;
    this.userId = data.rowData.userId;
    this.getUserGroup(this.userId);
    this.fs['userCode'].setValue(data.rowData.userCode);
    this.fs['userName'].setValue(data.rowData.userName);
    this.fs['email'].setValue(data.rowData.email);
    this.fs['mobile'].setValue(data.rowData.mobile);
    this.fs['reason'].setValue(data.rowData.reason);
    this.fs['status'].setValue(data.rowData.status);
    this.fs['isMobileApp'].setValue(data.rowData.isAppEnabled == true?'Y':'N');
  }
}