import { Component, TemplateRef, ViewChild } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { PgCommissionSetupService } from 'src/app/core/services/pg-commission-setup/pg-commission-setup.service';
import { TransferCcService } from 'src/app/core/services/transfer-cc/transfer-cc.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';

@Component({
  selector: 'app-transfer-cc-card-list',
  templateUrl: './transfer-cc-card-list.component.html',
  styleUrls: ['./transfer-cc-card-list.component.css']
})
export class TransferCcCardListComponent {
  submitted: boolean = false;
  cardSearchForm: FormGroup;
  cardStatusForm: FormGroup;
  cardForm: FormGroup;
  currentUser: any;
  @ViewChild("addCardDialog") addCardDialog: TemplateRef<any>;
  columnDefs: any;
  components: { actionItemsAgGrid: typeof ActionItemsAgGridComponent; };
  cardList: any;
  docPath: any = '';
  selectedCard: any;
  action: any;
  bankList: any;
  cardTypeList: any;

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
    this.initializeCardTable();
    this.initializeCardStatusForm();
    this.initializeCardForm();
  }

  initializeSearchForm() {
    this.cardSearchForm = this.formBuilder.group({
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

    this.getCardList();
  }

  initializeCardForm() {
    this.cardForm = this.formBuilder.group({
      cardId: ['', [Validators.required]],
      enrollId: ['', [Validators.required]],
      cardNumber: ['', [Validators.required, Validators.maxLength(4)]],
      bankId: ['', [Validators.required]],
      cardExpiry: ['', [Validators.required, this.expiryValidator]],
      nameOnCard: ['', [Validators.required]],
      cardTypeId: ['', [Validators.required]],
      cardImage: [''],
      cardImage2: [''],
      status: ['', [Validators.required]],
      reason: []
    });
  }

  expiryValidator(control: AbstractControl) {
    const regex = /^(0[1-9]|1[0-2])\/\d{2}$/;
    const value = control.value;

    if (!regex.test(value)) return { invalidFormat: true };

    const [month, year] = value.split('/').map(Number);
    const now = new Date();
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;

    if (year < currentYear || (year === currentYear && month < currentMonth)) {
      return { expired: true };
    }

    return null;
  }

  get f() {
    return this.cardSearchForm.controls;
  }

  get csf() {
    return this.cardStatusForm.controls;
  }

  get cf() {
    return this.cardForm.controls;
  }
  initializeCardStatusForm() {
    this.cardStatusForm = this.formBuilder.group({
      status: ['', [Validators.required, Validators.maxLength(4)]],
      remarks: [''],
      reason: ['']
    });
  }

  initializeCardTable() {
    this.columnDefs = [
      { headerName: "CardId", field: "cardId" },
      { headerName: "Partner Code", field: "userCode" },
      // { headerName: "Partner Name", field: "userName" },
      { headerName: "EnrollMobile", field: "enrollMobileNumber" },
      { headerName: "Enroll Name", field: "enrollName" },
      { headerName: "Card Number", field: "cardNumber" },
      { headerName: "Card Type", field: "cardType" },
      { headerName: "Bank", field: "bankName" },
      { headerName: "CardExpiry", field: "cardExpiry" },
      { headerName: "NameOnCard", field: "nameOnCard" },
      { headerName: "Status", field: "statusName" },
      // { headerName: "Remarks", field: "remarks", tooltipField: 'remarks' },
      // { headerName: "Reason", field: "reason", tooltipField: 'reason' },
      { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Last Modified Date", field: "lastModifiedOn", valueFormatter: this.commonService.dateFormatter },
      // {
      //   headerName: "CardImage1", field: "cardImage", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
      //     onClick: this.openActionItems.bind(this), label: 'Download'
      //   }
      // },
      // {
      //   headerName: "Approve/Reject", field: "status", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
      //     onClick: this.openActionItems.bind(this), label: 'TopupVarification'
      //   }
      // },
      {
        headerName: "CardImage1", field: "cardImage", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'Download'
        }
      },
      {
        headerName: "CardImage2", field: "cardImage2", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'Download'
        }
      },
      {
        headerName: "Action", field: "isActive", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'Action'
        }
      }
    ];
  }

  openActionItems(data: any, action?: any) {
    if (action === 'D') {
      this.docPath = data.rowData.cardImage;
      this.downloadFile();
    } if (action === 'D2') {
      this.docPath = data.rowData.cardImage2;
      this.downloadFile();
    }

    this.selectedCard = data.rowData;
    this.action = action;

    //Approve/Reject card
    if (action === "A" || action === "X") {
      this.csf['status'].setValue(action);
      const msg: any = 'Are you sure to ' + (action === "A" ? 'Approve' : 'Reject') + ' this card request?';
      this.msg.showMessage('Warning', {
        body: msg,
        callback: this.CallBackMethod,
        caller: this,
        isConfirmation: true,
        btnText: 'Yes',
        cancelBtnText: 'No',
        IsCancel: false
      })
    }

    if (action === 'edit') {
      this.openUpdateCardDialog();
    }

    if (action === 'Disable' || action === 'Enable' || action === 'Delete') {
      const msg: any = `Are you sure to ${action} this?`;
      this.msg.showMessage('Warning', {
        body: msg,
        callback: this.actionBackMethod,
        caller: this,
        isConfirmation: true,
        btnText: 'Yes',
        cancelBtnText: 'No',
        IsCancel: false
      });
    }
  }

  CallBackMethod(modelRef: NgbModalRef, Caller: TransferCcCardListComponent) {
    //Caller.isVerifyAcc = true;
    Caller.verifyAccount();
  }

  actionBackMethod(modelRef: NgbModalRef, caller: TransferCcCardListComponent) {
    caller.changeStatus();
  }

  verifyAccount() {
    const payload = {
      cardId: this.selectedCard.cardId,
      status: this.csf['status'].value,
      remarks: '',
      reason: ''
    }
    this.transferCcService.verifyCard(payload).subscribe((response: any) => {
      this.submitted = false;
      if (response.status) {
        this.toastr.success(response.message);
        this.getCardList();
      } else {
        this.toastr.error(response.message);
      }
    });
  }

  downloadFile() {
    var FileSaver = require('file-saver');
    var fileName = this.docPath.split('//')[3];
    this.commonService.downloadFile(this.docPath).subscribe(response => {
      if (response.status == 404) {
        this.toastr.warning(response.title);
        return false;
      }
      FileSaver.saveAs(response, fileName);
    })
  }


  //--------GetCardList-----
  getCardList() {
    const payload = {
      "userCode": this.f['userCode'].value.trim(),
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value),
      "status": this.f['status'].value,
      "searchText": this.f['searchText'].value
    }
    this.transferCcService.getCardsForAdmin(payload).subscribe((response: any) => {
      this.submitted = false;
      if (response.status) {
        this.cardList = response.data;
      } else {
        this.toastr.error(response.message);
      }
    });
  }

  changeStatus() {
    const payload = {
      "id": this.selectedCard.cardId,
      "action": this.action
    }
    this.transferCcService.changeCardStatus(payload).subscribe((result: any) => {
      if (result) {
        this.getCardList();
      }
    })
  }

  openUpdateCardDialog() {
    this.getBankList();
    this.getPGCardTypeList();
    this.loadFormData(this.selectedCard);
    this.submitted = false;
    this.modal.open(this.addCardDialog, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
  }

  loadFormData(data: any) {
    this.cardForm.patchValue({
      cardId: data.cardId,
      enrollId: data.enrollId,
      cardNumber: data.cardNumber,
      bankId: data.bankId,
      cardExpiry: data.cardExpiry,
      nameOnCard: data.nameOnCard,
      cardTypeId: data.cardTypeId,
      cardImage: data.cardImage,
      cardImage2: data.cardImage2,
      status: data.status,
      reason: data.reason
    });
  }

  //------updateCard------
  updateCard() {
    this.submitted = true;
    if (this.cardForm.invalid) {
      return false;
    }

    this.transferCcService.updateCard(this.cardForm.value).subscribe((response: any) => {
      this.submitted = false;
      if (response.status) {
        this.toastr.success(response.message);
        this.getCardList();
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

  getPGCardTypeList() {
    this.commissionsrvc.getPGCardTypeList().subscribe((result: any) => {
      if (result.status) {
        this.cardTypeList = result.data;
      } else {
        this.toastr.error(result.message)
      }
    });
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }
}

