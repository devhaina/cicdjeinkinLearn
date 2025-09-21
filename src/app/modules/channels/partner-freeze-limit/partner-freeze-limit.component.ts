import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';

@Component({
  selector: 'app-partner-freeze-limit',
  templateUrl: './partner-freeze-limit.component.html',
  styleUrls: ['./partner-freeze-limit.component.css']
})
export class PartnerFreezeLimitComponent {
  submitted: any;
  formGroup!: FormGroup;
  formGroupSave!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  dateInvalid: boolean = false;
  isShow: boolean = false;
  partnerCode: any = '';
  isPartnerSearch: boolean = false;
  submittedsave: any;
  isSubmitFreeze: boolean = false;
  userSearchResult: any;
  isSearch = false;
  isDisabled:boolean = false;
  components: { actionItemsAgGrid: typeof ActionItemsAgGridComponent; };
  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService,
    private partnerService: PartnerService, private toastr: ToastrService
  ) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      userCode: ['', [Validators.minLength(3)]],
      referenceId: [''],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
      status: [''],
    });

    this.formGroupSave = this.formBuilder.group({
      amount: ['', [Validators.required]],
      remarks: ['', [Validators.required]],
      status: [''],
    });

    this.fs['status'].setValue('A');

    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));

    this.columnDefs = [
      {
        headerName: "Action", field: "userCode", width: 60, cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this),label:'PartnerFreezeLimit'
        }
      },
      { headerName: "Partner Code", field: "userCode" },
      { headerName: "Partner Name", field: "userName" },
      { headerName: "Mobile", field: "mobile" },
      { headerName: "Email", field: "email" },
      { headerName: "State", field: "stateName" },
      { headerName: "Freeze Amount", field: "amount" },
      { headerName: "Remarks", field: "remarks",tooltipField:"remarks" },
      { headerName: "Avail Balance", field: "availBal" },
      { headerName: "Status", field: "statusName" },
      { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "CreatedBy", field: "createdBy" },
      { headerName: "Modified Date", field: "lastModifiedOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Modified By", field: "lastModifiedBy" }
    ];

    this.defaultColDef = {
      sortable: true,
      filter: true,
      flex: 1,
      minWidth: 120,
      maxWidth: 200,
      resizable: true,
    };
  }

  get f() {
    return this.formGroup.controls;
  }

  get fs() {
    return this.formGroupSave.controls;
  }

  searchPartnerFreezeLimit() {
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
      const searchDataJson = {
        "partnerId": 0,
        "userCode": this.f['userCode'].value.toUpperCase(),
        "fromDate": (this.currentUser.userType == 0 && this.f['userCode'].value !== '') ? '' : this.commonService.getDateFormat(this.f['fromDate'].value),
        "toDate": (this.currentUser.userType == 0 && this.f['userCode'].value !== '') ? '' : this.commonService.getDateFormat(this.f['toDate'].value),
        "status": this.f['status'].value
      }
      this.partnerService.searchPartnerFreezeLimit(searchDataJson).subscribe(result => {
        if (result) {
          this.rowData = result;
        }
      })
  }

  isFreezeFormVisible() {
    this.isShow = !this.isShow;
    this.isSearch = false;
    this.userSearchResult = null;
    this.partnerCode = '';
    this.fs['amount'].setValue('');
    this.fs['remarks'].setValue('');
    this.fs['status'].setValue('');
  }

  searchPartnerDetails() {
    if (this.partnerCode == '') {
      this.isPartnerSearch = true;
      return false;
    }
    this.partnerService.getPartnerDetail(this.partnerCode.toUpperCase()).subscribe((result: any) => {
      if (result.length > 0) {
        this.userSearchResult = result[0];
        this.isSubmitFreeze = true;
      } else {
        this.isSubmitFreeze = false;
        this.userSearchResult = [];
        this.toastr.warning('Invalid Partner Code or Not Found.');
      }
    });
  }
  savePartnerFreezeLimit() {
    this.submittedsave = true;
    if (this.formGroupSave.invalid) {
      return false;
    }
 
    const payload = {
      "partnerId": this.userSearchResult.partnerId,
      "amount": this.fs['amount'].value,
      "remarks": this.fs['remarks'].value,
      "status": this.fs['status'].value,
      "userby": this.currentUser.userCode.toUpperCase(),
    }
    this.partnerService.savePartnerFreezeLimit(payload).subscribe((response: any) => {
      if (response[0].responseCode == '00') {
        this.searchPartnerFreezeLimit()
        this.toastr.success(response[0].responseMessage)

        this.fs['amount'].setValue('');
        this.fs['remarks'].setValue('');
        this.partnerCode = '';
        this.isSubmitFreeze = false;
        this.isShow = false;
      }
    });
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  openActionItems(data: any, action?: any) {
     
    this.isFreezeFormVisible();
    this.userSearchResult = data.rowData;
    this.partnerCode = data.rowData.userCode;
    this.fs['amount'].setValue(data.rowData.amount);
    this.fs['remarks'].setValue(data.rowData.remarks);
    this.fs['status'].setValue(data.rowData.status);
    this.isSearch = true;
  }
}