import { Component, ElementRef, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { TransactionLimitConfigService } from 'src/app/core/services/configuration/limit-config/transaction-limit-config.service';
import { DmtPayoutService } from 'src/app/core/services/dmt-payout/dmt-payout.service';
import { MessageService } from 'src/app/core/services/message.service';
import { TransferCcService } from 'src/app/core/services/transfer-cc/transfer-cc.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';

@Component({
  selector: 'app-dmt-commission-configuration',
  templateUrl: './dmt-commission-configuration.component.html',
  styleUrls: ['./dmt-commission-configuration.component.css'],
})
export class DmtCommissionConfigurationComponent {
 file: File | null = null;;
  fileName: any;
  imageBase64: any;
  @ViewChild('fileInput') fileInput!: ElementRef;

  formGroup!: FormGroup;
  eformGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  submitted = false;
  dateInvalid: boolean = false;
  components: { actionItemsAgGrid: typeof ActionItemsAgGridComponent };
  selectedRow: any;
  action: any;
  @ViewChild('addEditDialog') addEditDialog: TemplateRef<any>;
  validAadhar: string;
  serviceList: any;
  constructor(
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private transactionLimitConfigService: TransactionLimitConfigService,
    private dmtPayoutService: DmtPayoutService,
    private toastr: ToastrService,
    private msg: MessageService,
    private modal: NgbModal,
    private transferCcService: TransferCcService
  ) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent,
    };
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
    return this.commonService.numberAndDecimalOnly(event);
  }

  initializeTable() {
    this.columnDefs = [
      { headerName: 'DOS Id', field: 'id' },
      { headerName: 'Partner Code', field: 'partnerCode' },
      // { headerName: 'Partner Id', field: 'partnerId' },
      { headerName: 'Charge Type', field: 'chargeType' },
      { headerName: 'IMPS Charge', field: 'impsCharge' },
      { headerName: 'NEFT Charge', field: 'neftCharge' },
      { headerName: 'Margin(F/P)', field: 'marginType' },
      { headerName: 'DMT Retailer', field: 'dmtRetailerMargin' },
      { headerName: 'Distribiter', field: 'distributorMargin' },
      { headerName: 'Super Distribiter', field: 'superDistributorMargin' },
      // {
      //   headerName: 'Status',
      //   field: 'isActive'
      // },
      {
        headerName: 'Created On',
        field: 'createdOn',
        valueFormatter: this.commonService.dateFormatter,
      },
      {
        headerName: 'Last Modified On',
        field: 'lastModifiedOn',
        valueFormatter: this.commonService.dateFormatter,
      },
      {
        headerName: 'Action',
        field: 'isActive',
        cellRenderer: 'actionItemsAgGrid',
        cellRendererParams: {
          onClick: this.openActionItems.bind(this),
          label: 'Action',
        },
      },
    ];
  }

  initializeSearchForm() {
    this.formGroup = this.formBuilder.group({
      userCode: [''] 
    });
  }

  initializeSaveForm() {
    this.eformGroup = this.formBuilder.group({
      id: [0],
      partnerId: [0],
      partnerCode: [''],
      serviceId: [0],
      chargeType: ['F', [Validators.required]],
      impsCharge: ['', [Validators.required]],
      neftCharge: ['', [Validators.required]],
      marginType: ['F', [Validators.required]], //F-fixed , P-percentage
      dmtRetailerMargin: ['', [Validators.required]],
      distributorMargin: ['', [Validators.required]],
      superDistributorMargin: ['', [Validators.required]],
      isActive: [true, [Validators.required]],
      createdBy: [this.currentUser.userCode],
    });
  }

  loadFormData(data: any) {
    this.eformGroup.patchValue({
      id: data.id,
      partnerCode: data.partnerCode,
      partnerId: data.partnerId,
      serviceId: data.serviceId,
      chargeType: data.chargeType,
      impsCharge: data.impsCharge,
      neftCharge: data.neftCharge,
      marginType: data.marginType, //F-fixed , P-percentage
      dmtRetailerMargin: data.dmtRetailerMargin,
      distributorMargin: data.distributorMargin,
      superDistributorMargin: data.superDistributorMargin,
      isActive: data.isActive,
      createdBy: this.currentUser.userCode,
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
        IsCancel: false,
      });
    }
  }

  callBackMethod(
    modelRef: NgbModalRef,
    caller: DmtCommissionConfigurationComponent
  ) {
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

    const payload = { PartnerCode: null, PartnerId: null };
    this.dmtPayoutService
      .getDmtPayoutCommissions(payload)
      .subscribe((result: any) => {
        console.log(result);
        if (result) {
          this.rowData = result;
        }
      });
  }

  close() {
    this.eformGroup.reset();
    this.ef['partnerCode'].setValue('');
    this.ef['partnerId'].setValue('');
    this.ef['serviceId'].setValue('');
    this.ef['chargeType'].setValue('F');
    this.ef['impsCharge'].setValue('');
    this.ef['neftCharge'].setValue('');
    this.ef['marginType'].setValue('F'); //F-fixed , P-percentage
    this.ef['dmtRetailerMargin'].setValue('');
    this.ef['distributorMargin'].setValue('');
    this.ef['superDistributorMargin'].setValue('');
    this.ef['isActive'].setValue(true);
    this.ef['createdBy'].setValue(this.currentUser.userCode);
    this.submitted = false;
    this.modal.dismissAll();
  }

  openAddEditDialog() {
    this.submitted = false;
    this.modal.open(this.addEditDialog, {
      backdrop: 'static',
      size: 'lg',
      keyboard: false,
      centered: true,
    });
  }

  saveUpdateCommission() {
    this.submitted = true;

    if (this.eformGroup.invalid) {
      return false;
    }
    console.log(this.eformGroup.value);
    this.dmtPayoutService
      .saveDmtPayoutCommissions(this.eformGroup.value)
      .subscribe((result: any) => {
        if (result) {
          this.search();
          this.close();
        }
      });
  }


  //#region Modal for uploading excel
downloadSemplefile(){
  const fileName = 'DMTCommissionUploadSample.csv';
  this.downloadExcel(fileName);
}

downloadExcel(fileName: string) {
 this.dmtPayoutService.downloadCommisionFile().subscribe((result: Blob) => {
  
  const blob: Blob = result; 
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');  
    a.href = url;
    a.download = fileName;
    a.click();
    window.URL.revokeObjectURL(url);
  });
}

  handleFileInput(files: any) {
    this.file = files.target.files[0];
    if (this.file && this.commonService.isValidCsvFile(this.file.name)) {
      this.fileName = this.file.name;
      var myReader: FileReader = new FileReader();
      myReader.onloadend = (e) => {
        this.imageBase64 = (myReader.result)?.toString().split(',')[1];
      }
      myReader.readAsDataURL(this.file);
    } else {
      this.toastr.warning('Please upload valid file.');
    }
  }

  upload() {
    if (this.file && this.commonService.isValidCsvFile(this.file.name)) {
      const formData = new FormData();
      formData.append("file", this.file);

      this.dmtPayoutService.uploadFile(formData).subscribe((result: any) => {
        if (result) {
          this.toastr.success('Uploaded successfully');
          this.fileInput.nativeElement.value = "";
          this.file = null;
        } else {
          this.toastr.error('Somthing went wrong!')
        }
      });

    } else {
      this.toastr.warning('Please upload valid file.');
    }
  }
  //#endregion
}
