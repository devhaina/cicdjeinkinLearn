import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ServiceModel, serviceProp } from 'src/app/core/models/servicemodel';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-add-account',
  templateUrl: './add-account.component.html',
  styleUrls: ['./add-account.component.css'],
})
export class AddAccountComponent {
  submitted: any;
  formGroup!: FormGroup;
  formGroupSave!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  dateInvalid: boolean = false;
  isShow: boolean = false;
  partnerCode: any = '';
  isPartnerSearch: boolean = false;
  submittedsave: any;
  isSubmitFreeze: boolean = false;
  userSearchResult: any;
  file: File;
  fileName: any;
  imageBase64: any;
  masterData = { id: 0, status: 'A', listfor: 0 };
  bankList: any;
  components: any;
  isEdit: boolean = false;
  accountId: any;
  docPath: any = '';
  partnerAccDetail: any;
  @ViewChild('template') modalContent: TemplateRef<any>;
  txnResponse: any;
  constructor(
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private partnerService: PartnerService,
    private toastr: ToastrService,
    private msg: MessageService,
    private transactionsService: TransactionsService,
    private modal: NgbModal
  ) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent,
    };
  }

  get f() {
    return this.formGroup.controls;
  }

  get fs() {
    return this.formGroupSave.controls;
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      userCode: ['', [Validators.minLength(3)]],
      fromDate: ['', [Validators.required]],
      toDate: ['', [Validators.required]],
      status: [''],
    });
    this.getMasterBank();

    this.f['fromDate'].setValue(
      this.commonService.getDateForCalender(new Date())
    );
    this.f['toDate'].setValue(
      this.commonService.getDateForCalender(new Date())
    );

    this.formGroupSave = this.formBuilder.group({
      accountName: ['', [Validators.required]],
      accountNumber: [
        '',
        [
          Validators.required,
          Validators.pattern(environment.regex.accountNumber),
        ],
      ],
      ifscCode: [
        '',
        [
          Validators.required,
          Validators.pattern(environment.regex.ifsc),
          Validators.maxLength(11),
        ],
      ],
      bankId: ['', [Validators.required]],
      receipt: [''],
      remarks: [''],
      reason: [''],
      status: [''],
    });

    this.fs['bankId'].setValue('');
    this.fs['bankId'].updateValueAndValidity();
    this.fs['status'].setValue('P');
    this.fs['status'].updateValueAndValidity();
    if (this.currentUser.userType != 0) {
      this.fs['reason'].disable();
      this.fs['status'].disable();
      this.f['userCode'].setValue(this.currentUser.userCode);
      this.f['userCode'].disable();
      this.fs['receipt'].addValidators(Validators.required);
    }

    this.columnDefs = [
      {
        headerName: 'Action',
        field: 'accountId',
        width: 60,
        cellRenderer: 'actionItemsAgGrid',
        cellRendererParams: {
          onClick: this.openActionItems.bind(this),
          label: 'AddAccount',
        },
      },
      { headerName: 'Partner Code', field: 'userCode' },
      { headerName: 'Partner Name', field: 'userName' },
      { headerName: 'A/c Name', field: 'accountName' },
      { headerName: 'A/c Number', field: 'accountNumber' },
      { headerName: 'Bank', field: 'bankName' },
      { headerName: 'IFSC', field: 'ifscCode' },
      {
        headerName: 'A/c Verify',
        field: 'accountVerified',
        cellRenderer: 'actionItemsAgGrid',
        cellRendererParams: {
          onClick: this.openActionItems.bind(this),
          label: 'PartnerAccVerify',
        },
      },
      { headerName: 'A/c Verified Name', field: 'accountVerifiedName' },
      { headerName: 'Status', field: 'statusName' },
      { headerName: 'Remarks', field: 'remarks', tooltipField: 'remarks' },
      { headerName: 'Reason', field: 'reason', tooltipField: 'reason' },
      {
        headerName: 'Created Date',
        field: 'createdOn',
        valueFormatter: this.commonService.dateFormatter,
      },
      {
        headerName: 'Last Modified Date',
        field: 'lastModifiedOn',
        valueFormatter: this.commonService.dateFormatter,
      },
    ];
  }

  showDetailsForm() {
    this.isShow = !this.isShow;
    this.isEdit = false;
    this.formGroupSave.reset();
    this.submittedsave = false;
    this.fs['bankId'].setValue('');
    this.fs['bankId'].updateValueAndValidity();
    this.fs['status'].setValue('P');
    this.fs['status'].updateValueAndValidity();
    if (this.currentUser.userType != 0) {
      this.fs['reason'].disable();
      this.fs['status'].disable();
      this.f['userCode'].setValue(this.currentUser.userCode);
      this.f['userCode'].disable();
    }
    if (this.isEdit == false)
      this.fs['receipt'].addValidators(Validators.required);
    else this.fs['receipt'].removeValidators(Validators.required);
  }

  searchPartnerAddAccount() {
    {
      this.submitted = true;
      if (this.formGroup.invalid) {
        return false;
      }
      if (
        !this.commonService.fromDateShouldSmallToToDate(
          this.f['fromDate'].value,
          this.f['toDate'].value
        )
      ) {
        this.toastr.warning('To Date cannot be less than From Date.');
        return false;
      } else {
        this.dateInvalid = false;
      }
      const searchDataJson = {
        partnerId: this.currentUser.userType == 0 ? 0 : this.currentUser.userId,
        userCode:
          this.currentUser.userType == 0
            ? this.f['userCode'].value.trim()
            : this.currentUser.userCode,
        fromDate:
          this.f['userCode'].value.trim().length > 0
            ? ''
            : this.currentUser.userType != 0
            ? ''
            : this.commonService.getDateFormat(this.f['fromDate'].value),
        toDate:
          this.f['userCode'].value.trim().length > 0
            ? ''
            : this.currentUser.userType != 0
            ? ''
            : this.commonService.getDateFormat(this.f['toDate'].value),
        status: this.f['status'].value,
      };
      this.partnerService
        .searchPartnerAccount(searchDataJson)
        .subscribe((result) => {
          if (result) {
            this.rowData = result;
          }
        });
    }
  }

  isFormVisible() {
    this.isShow = !this.isShow;
  }

  savePartnerAccount() {
    this.submittedsave = true;
    if (this.formGroupSave.invalid) {
      return false;
    }
    if (this.fs['bankId'].value == '') {
      return false;
    }
    const payload = {
      accountId: this.isEdit == true ? this.accountId : 0,
      partnerId: this.currentUser.userType == 0 ? 0 : this.currentUser.userId,
      accountName: this.fs['accountName'].value,
      accountNumber: this.fs['accountNumber'].value,
      ifscCode: this.fs['ifscCode'].value.toUpperCase(),
      bankId: this.fs['bankId'].value,
      AttachDoc: this.imageBase64,
      accountVerified:
        this.isEdit == true ? this.partnerAccDetail?.accountVerified : 'NO',
      remarks: this.fs['remarks'].value,
      reason: this.fs['reason'].value,
      status: this.fs['status'].value,
      userby: this.currentUser.userCode.toUpperCase(),
    };
    this.partnerService
      .savePartnerAccount(payload)
      .subscribe((response: any) => {
        if (response[0].responseCode == '00') {
          this.searchPartnerAddAccount();
          this.toastr.success(response[0].responseMessage);
          this.formGroupSave.reset();
          this.partnerCode = '';
          this.isSubmitFreeze = false;
          this.isShow = false;
          this.submittedsave = false;
        }
      });
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  handleFileInput(files: any) {
    this.file = files.target.files[0];
    if (this.file && this.commonService.isValidFile(this.file.name)) {
      this.fileName = this.file.name;
      var myReader: FileReader = new FileReader();
      myReader.onloadend = (e) => {
        this.imageBase64 = myReader.result?.toString().split(',')[1];
        this.fs['receipt'].setValue(this.imageBase64);
      };
      myReader.readAsDataURL(this.file);
    } else {
      this.toastr.warning('Please upload valid file.');
    }
  }

  getMasterBank() {
    this.masterData.listfor = 9;
    this.commonService
      .getMasterData(this.masterData)
      .subscribe((result: any) => {
        if (result) {
          this.bankList = result;
        }
      });
  }

  openActionItems(data: any, action?: any) {
    this.partnerAccDetail = data.rowData;
    this.docPath = data.rowData.attachDoc;
    this.fs['receipt'].removeValidators(Validators.required);
    if (action == 'D') {
      this.downloadFile();
    } else if (action == 'edit') {
      if (data.rowData.status == 'P' || data.rowData.status == 'X') {
        // if ((data.rowData.status == 'P' || data.rowData.status == 'X') || this.currentUser.userType == 0) {//Admin can edit in case of approved also
        // this.showDetailsForm();
        this.isEdit = true;
        this.isShow = !this.isShow;
        this.accountId = data.rowData.accountId;
        this.fs['accountName'].setValue(data.rowData.accountName);
        this.fs['accountNumber'].setValue(data.rowData.accountNumber);
        this.fs['bankId'].setValue(data.rowData.bankId);
        this.fs['ifscCode'].setValue(data.rowData.ifscCode);
        this.fs['reason'].setValue(data.rowData.reason);
        this.fs['remarks'].setValue(data.rowData.remarks);
        this.fs['status'].setValue(data.rowData.status);
      } else {
        this.toastr.warning('account is already approved.');
      }
    } else if (action == 'Verify A/c') {
      this.msg.showMessage('Warning', {
        body: 'To verify your a/c you will get charge of 4 rupees, are you sure to want to continue?',
        callback: this.CallBackMethod,
        caller: this,
        isConfirmation: true,
        btnText: 'Yes',
        cancelBtnText: 'No',
        IsCancel: false,
      });
    }
  }
  downloadFile() {
    var FileSaver = require('file-saver');
    var fileName = this.docPath.split('//')[3];
    this.commonService.downloadFile(this.docPath).subscribe((response) => {
      if (response.status == 404) {
        this.toastr.warning(response.title);
        return false;
      }
      FileSaver.saveAs(response, fileName);
    });
  }

  CallBackMethod(modelRef: NgbModalRef, Caller: AddAccountComponent) {
    //Caller.isVerifyAcc = true;
    Caller.submit();
  }

  submit() {
    var ServiceProp = new serviceProp();
    var model = new ServiceModel();
    ServiceProp.partnerId = this.partnerAccDetail.partnerId;
    ServiceProp.serviceId = environment.ServiceIds.subexAccVerServiceId;
    ServiceProp.agencyId = 0;
    ServiceProp.transType = 'D';
    ServiceProp.transDesc = '';
    ServiceProp.transAmt = 4;
    ServiceProp.transfees = 0;
    ServiceProp.status = 'P';
    ServiceProp.udf1 = this.partnerAccDetail.mobile;
    ServiceProp.udf2 = this.partnerAccDetail.accountNumber;
    ServiceProp.udf3 =
      'IMPS' +
      '/' +
      this.partnerAccDetail?.bankName +
      '/' +
      this.partnerAccDetail?.ifscCode;
    ServiceProp.udf4 = '';
    ServiceProp.udf5 = this.partnerAccDetail?.accountName;
    ServiceProp.udf6 = this.partnerAccDetail?.accountId;
    ServiceProp.udf7 = this.partnerAccDetail?.bankId;
    ServiceProp.udf8 = this.currentUser.userCode.toUpperCase();
    ServiceProp.transVia = 'W';
    const payload = model.getTransactionpayload(ServiceProp);
    this.transactionsService.newTransaction(payload).subscribe({
      next: (response: any) => {
        if (response && response[0].statusName == 'Failed') {
          this.txnResponse = response[0];
          this.modal.open(this.modalContent, {
            backdrop: 'static',
            size: 'md',
            keyboard: false,
            centered: true,
          });
        } else {
          this.txnResponse = response[0];
          this.modal.open(this.modalContent, {
            backdrop: 'static',
            size: 'md',
            keyboard: false,
            centered: true,
          });
          this.searchPartnerAddAccount();
        }
      },
    });
  }
  close() {
    this.modal.dismissAll();
  }
}
