import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AdharvalidatorService } from 'src/app/core/services/adharvalidator.service';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { TransferCcService } from 'src/app/core/services/transfer-cc/transfer-cc.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-transfer-cc-enroll-user-list',
  templateUrl: './transfer-cc-enroll-user-list.component.html',
  styleUrls: ['./transfer-cc-enroll-user-list.component.css']
})
export class TransferCcEnrollUserListComponent {
  formGroup!: FormGroup;
  eformGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  submitted = false;
  dateInvalid: boolean = false;
  components: { actionItemsAgGrid: typeof ActionItemsAgGridComponent; };
  selectedRow: any;
  action: any;
  @ViewChild("enrollDialog") enrollDialog: TemplateRef<any>;
  validAadhar: string;
  constructor(
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private transferCcService: TransferCcService,
    private adharsrvc: AdharvalidatorService,
    private toastr: ToastrService,
    private msg: MessageService,
    private modal: NgbModal) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      userCode: [''],
      status: [''],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
      searchText: ['']
    });

    let previous90Days = new Date();
    previous90Days.setDate(new Date().getDate() - 90);
    this.f['fromDate'].setValue(this.commonService.getDateForCalender(previous90Days));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
    if (this.currentUser.userType !== 0) {
      this.f['userCode'].setValue(this.currentUser.userCode.toUpperCase());
      this.f['userCode'].disable();
      this.f['userCode'].updateValueAndValidity();
    }
    this.initializeTable();
    this.initializeEnrollForm();
    this.search();

  }
  get f() {
    return this.formGroup.controls;
  }

  get ef() {
    return this.eformGroup.controls;
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  initializeTable() {
    this.columnDefs = [
      { headerName: "Enroll Id", field: "enrollId" },
      { headerName: "Partner Code", field: "userCode" },
      { headerName: "Name", field: "name" },
      { headerName: "MobileNumber", field: "mobileNumber" },
      { headerName: "AadharNumber", field: "aadharNumber" },
      { headerName: "CcMaxLimit", field: "ccMaxLimit" },
      { headerName: "TransferMaxLimit", field: "transferMaxLimit" },
      { headerName: "Status", field: "isActive", cellRenderer: this.commonService.getStatusIconV2 },
      { headerName: "Created On", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      {
        headerName: "Action", field: "status", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'Action'
        }
      }
    ];
  }

  initializeEnrollForm() {
    this.eformGroup = this.formBuilder.group({
      enrollId: ['', [Validators.required]],
      mobileNumber: ['', [Validators.required]],
      name: ['', [Validators.required]],
      aadharNumber: [''],
      cCMaxLimit: ['', [Validators.required]],
      transferMaxLimit: ['', [Validators.required]]
    });
  }

  loadFormData(data: any) {
    this.eformGroup.patchValue({
      enrollId: data.enrollId,
      mobileNumber: data.mobileNumber,
      name: data.name,
      aadharNumber: data.aadharNumber,
      cCMaxLimit: data.cCMaxLimit,
      transferMaxLimit: data.transferMaxLimit
    });
  }

  openActionItems(data: any, action?: any) {
    this.selectedRow = data.rowData;
    this.action = action;
    if (action === 'edit') {
      this.openEnrollDialog();
    } else {
      const msg: any = `Are you sure to ${action} this?`;
      this.msg.showMessage('Warning', {
        body: msg,
        callback: this.callBackMethod,
        caller: this,
        isConfirmation: true,
        btnText: 'Yes',
        cancelBtnText: 'No',
        IsCancel: false
      })
    }
  }

  callBackMethod(modelRef: NgbModalRef, caller: TransferCcEnrollUserListComponent) {
    caller.changeEnrollmentStatus();
  }

  search() {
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
      "userCode": this.currentUser.userType == 0 ? this.f['userCode'].value.toUpperCase() : this.currentUser.userCode.toUpperCase(),
      "status": this.f['status'].value,
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value),
      "searchText": this.f['searchText'].value
    }
    this.transferCcService.getEnrollUsers(payload).subscribe((result: any) => {
      if (result) {
        this.rowData = result;
      }
    })
  }

  changeEnrollmentStatus() {
    const payload = {
      "id": this.selectedRow.enrollId,
      "action": this.action
    }
    this.transferCcService.changeEnrollmentStatus(payload).subscribe((result: any) => {
      if (result) {
        this.search();
      }
    })
  }

  close() {
    this.eformGroup.reset();
    this.modal.dismissAll();
  }

  openEnrollDialog() {
    this.submitted = false;
    this.loadFormData(this.selectedRow);
    this.modal.open(this.enrollDialog, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
  }

  verifyAdhar(event: any) {
    var result = this.adharsrvc.verify(event.target);
    this.validAadhar = result;
  }

  update() {
    this.submitted = true;

    if (this.eformGroup.invalid) {
      return false;
    }

    if (this.commonService.repetativeMobileCheck(this.ef['mobileNumber'].value)) {
      this.toastr.warning('Invalid Customer Mobile.');
      return false;
    }

    this.transferCcService.updateTransferCcEnroll(this.eformGroup.value).subscribe((result: any) => {
      if (result) {
        this.search();
        this.close();
      }
    })
  }
}
