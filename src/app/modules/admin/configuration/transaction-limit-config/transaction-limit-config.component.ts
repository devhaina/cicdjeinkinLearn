import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { TransactionLimitConfigService } from 'src/app/core/services/configuration/limit-config/transaction-limit-config.service';
import { MessageService } from 'src/app/core/services/message.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';

@Component({
  selector: 'app-transaction-limit-config',
  templateUrl: './transaction-limit-config.component.html',
  styleUrls: ['./transaction-limit-config.component.css']
})
export class TransactionLimitConfigComponent {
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
  @ViewChild("addEditDialog") addEditDialog: TemplateRef<any>;
  validAadhar: string;
  serviceList: any;
  constructor(
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private transactionLimitConfigService: TransactionLimitConfigService,
    private toastr: ToastrService,
    private msg: MessageService,
    private modal: NgbModal) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');

    this.initializeSearchForm();
    this.initializeTable();
    this.initializeSaveForm();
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
      { headerName: "LimitConfigId", field: "limitConfigId" },
      { headerName: "Partner Code", field: "partnerCode" },
      { headerName: "ServiceName", field: "serviceName" },
      { headerName: "MinLimit", field: "minLimit" },
      { headerName: "MaxLimit", field: "maxLimit" },
      { headerName: "Frequency", field: "frequencyName" },
      { headerName: "LimitType", field: "limitTypeName" },
      { headerName: "Status", field: "status", cellRenderer: this.commonService.getStatusIcon },
      { headerName: "Created On", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      {
        headerName: "Action", field: "status", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'Action'
        }
      }
    ];
  }

  initializeSearchForm() {
    this.formGroup = this.formBuilder.group({
      userCode: [''],
      serviceId: [''],
      limitType: ['']
    });
  }

  initializeSaveForm() {
    this.eformGroup = this.formBuilder.group({
      limitConfigId: [''],
      partnerCode: [''],
      partnerId: [''],
      serviceId: [''],
      minLimit: ['', [Validators.required]],
      maxLimit: ['', [Validators.required]],
      frequency: ['', [Validators.required]],
      limitType: ['', [Validators.required]]
    });

    this.eformGroup.get('limitType')?.valueChanges.subscribe(value => {
      if (value) {
        this.getServicesForLimitConfig(value);
      } else {
        this.serviceList = null;
      }
    });
  }

  loadFormData(data: any) {
    this.eformGroup.patchValue({
      limitConfigId: data.limitConfigId,
      partnerCode: data.partnerCode,
      partnerId: data.partnerId,
      serviceId: data.serviceId,
      minLimit: data.minLimit,
      maxLimit: data.maxLimit,
      frequency: data.frequency,
      limitType: data.limitType
    });
  }

  openActionItems(data: any, action?: any) {
    this.selectedRow = data.rowData;
    this.action = action;
    if (action === 'edit') {
      this.loadFormData(this.selectedRow);
      this.openAddEditDialog();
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

  callBackMethod(modelRef: NgbModalRef, caller: TransactionLimitConfigComponent) {
    caller.changeStatus();
  }

  changeStatus() {
    // const payload = {
    //   "id": this.selectedRow.enrollId,
    //   "action": this.action
    // }
    // this.transferCcService.changeEnrollmentStatus(payload).subscribe((result: any) => {
    //   if (result) {
    //     this.search();
    //   }
    // })
  }

  search() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }

    this.transactionLimitConfigService.search(this.formGroup.value).subscribe((result: any) => {
      if (result) {
        this.rowData = result.data;
      }
    })
  }

  close() {
    this.eformGroup.reset();
    this.ef['limitType'].setValue('');
    this.ef['frequency'].setValue('');
    this.ef['serviceId'].setValue('');
    this.modal.dismissAll();
  }

  openAddEditDialog() {
    this.submitted = false;
    this.modal.open(this.addEditDialog, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
  }

  save() {
    this.submitted = true;

    if (this.eformGroup.invalid) {
      return false;
    }

    this.transactionLimitConfigService.save(this.eformGroup.value).subscribe((result: any) => {
      if (result) {
        this.search();
        this.close();
      }
    })
  }

  getServicesForLimitConfig(value: any) {
    let limitType = parseInt(value);
    this.transactionLimitConfigService.getServicesForLimitConfig(limitType).subscribe((result: any) => {
      if (result) {
        this.serviceList = result;
      }
    });
  }
}
