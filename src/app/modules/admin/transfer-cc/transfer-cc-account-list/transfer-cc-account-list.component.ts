import { Component, TemplateRef, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { PgCommissionSetupService } from 'src/app/core/services/pg-commission-setup/pg-commission-setup.service';
import { TransferCcService } from 'src/app/core/services/transfer-cc/transfer-cc.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-transfer-cc-account-list',
  templateUrl: './transfer-cc-account-list.component.html',
  styleUrls: ['./transfer-cc-account-list.component.css']
})
export class TransferCcAccountListComponent {
submitted: boolean = false;
  searchForm: FormGroup;
  accountForm: FormGroup;
  currentUser: any;
  @ViewChild("updateAccountDialog") updateAccountDialog: TemplateRef<any>;
  columnDefs: any;
  components: { actionItemsAgGrid: typeof ActionItemsAgGridComponent; };
  accountList: any;
  selectedAccount: any;
  action: any;
  bankList: any;

  constructor(
    private formBuilder: FormBuilder,
    private toastr: ToastrService,
    private commonService: CommonService,
    private transferCcService: TransferCcService,
    private modal: NgbModal,
    private msg: MessageService,
    private commissionsrvc: PgCommissionSetupService
  ) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.initializeSearchForm();
    this.initializeAccountable();
    this.initializeAccountForm();
  }

  initializeSearchForm() {
    this.searchForm = this.formBuilder.group({
      userCode: [''],
      fromDate: [''],
      toDate: [''],
      status: [''],
      searchText: ['']
    });

    // let previous90Days = new Date();
    // previous90Days.setDate(new Date().getDate() - 90);
    // this.f['fromDate'].setValue(this.commonService.getDateForCalender(previous90Days));
    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));

    this.getAccountList();
  }

  initializeAccountForm() {
      this.accountForm = this.formBuilder.group({
        accountId: ['', [Validators.required]],
        enrollId: ['', [Validators.required]],
        cardId: ['', [Validators.required]],
        accountNumber: ['', [Validators.required, Validators.pattern(environment.regex.accountNumber)]],
        ifscCode: ['', [Validators.required, Validators.pattern(environment.regex.ifsc), Validators.maxLength(11)]],
        bankId: ['', [Validators.required]],
        accountHolderName: [''],
        status: ['', [Validators.required]],
        specialApproval:[false],
        reason:[]
      });
    }

  get f() {
    return this.searchForm.controls;
  }

  get af() {
    return this.accountForm.controls;
  }

   initializeAccountable() {
    this.columnDefs = [
      { headerName: "AccountId", field: "accountId" },
      { headerName: "Partner Code", field: "userCode" },
      // { headerName: "Partner Name", field: "userName" },
      { headerName: "EnrollMobile", field: "enrollMobileNumber" },
      { headerName: "Enroll Name", field: "enrollName" },
      { headerName: "Card Number", field: "cardNumber" },
      { headerName: "CardHolderName", field: "nameOnCard" },
      { headerName: "Account Number", field: "accountNumber" },
      { headerName: "AccountHolderName", field: "accountHolderName" },
      { headerName: "Bank Name", field: "bankName" },
      { headerName: "IFSC", field: "ifscCode" },
      { headerName: "Status", field: "statusName" },
      { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Modified Date", field: "lastModifiedOn", valueFormatter: this.commonService.dateFormatter },
      {
        headerName: "Action", field: "isActive", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'Action'
        }
      }
    ];
  }

  openActionItems(data: any, action?: any) {
    this.selectedAccount = data.rowData;
    this.action = action;
    if (action === 'edit') {
      this.openUpdateCardDialog();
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

  callBackMethod(modelRef: NgbModalRef, caller: TransferCcAccountListComponent) {
    caller.changeStatus();
  }

  //--------GetCardList-----
  getAccountList() {
    const payload = {
      "userCode": this.f['userCode'].value.trim(),
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value),
      "status": this.f['status'].value,
      "searchText": this.f['searchText'].value
    }
    this.transferCcService.getAccountsForAdmin(payload).subscribe((response: any) => {
      this.submitted = false;
      if (response.status) {
        this.accountList = response.data;
      } else {
        this.toastr.error(response.message);
      }
    });
  }

  changeStatus() {
    const payload = {
      "id": this.selectedAccount.accountId,
      "action": this.action
    }
    this.transferCcService.changeAccountStatus(payload).subscribe((result: any) => {
      if (result) {
        this.getAccountList();
      }
    })
  }

  openUpdateCardDialog() {
    this.getBankList();
    this.loadFormData(this.selectedAccount);
    this.submitted = false;
    this.modal.open(this.updateAccountDialog, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
  }

  loadFormData(data: any) {
    this.accountForm.patchValue({
      accountId:data.accountId,
      enrollId: data.enrollId,
      bankId: data.bankId,
      cardId: data.cardId,
      accountNumber: data.accountNumber,
      ifscCode: data.ifscCode,
      accountHolderName: data.accountHolderName,
      status:data.status,
      reason:data.reason,
      specialApproval:data.specialApproval
    });
  }

  //----updateAccount-----
  updateAccount() {
    this.submitted = true;
    if (this.accountForm.invalid) {
      return false;
    }

    this.transferCcService.updateAccount(this.accountForm.value).subscribe((response: any) => {
      this.submitted = false;
      if (response.status) {
        this.toastr.success(response.message);
        this.getAccountList();
        this.close();
      } else {
        this.toastr.error(response.message);
      }
    });

  }

  close() {
    this.modal.dismissAll();
  }

  //-----banklist----
  getBankList() {
    const payload = { id: 0, status: '', listfor: 9 };
    this.commonService.getMasterData(payload).subscribe((result: any) => {
      if (result != null) {
        this.bankList = result;
      }
    })
  }
  
  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }
}
