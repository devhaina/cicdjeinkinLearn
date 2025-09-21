import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbDatepickerConfig, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { WalletService } from 'src/app/core/services/wallet.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { TopupVerificationModalComponent } from 'src/app/modules/Wallet/topup-verification-modal/topup-verification-modal.component';

@Component({
  selector: 'app-topup-verification',
  templateUrl: './topup-verification.component.html',
  styleUrls: ['./topup-verification.component.css']
})
export class TopupVerificationComponent {
  formGroup!: FormGroup;
  submitted: any;
  amountInWords: any;
  rowData: any;
  masterData = { id: 0, status: 'A', listfor: 0 };
  columnDefs: any;
  companyAcc: any;
  currentUser: any;
  components: any;

  constructor(private formBuilder: FormBuilder,
    private commonService: CommonService,
    private toastr: ToastrService,
    private walletsrvc: WalletService,
    public activeModal: NgbModal
  ) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      topupId: [''],
      partnerCode: [''],
      beneficiaryAcc: [''],
      toDate: ['', [Validators.required]],
      fromDate: ['', [Validators.required]],
      status: ['', [Validators.required]]
    });

    this.columnDefs = [
      {
        headerName: "Action", field: "topupId", width: 110, cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this),label:'TopupVarification'
        }
      },
      { headerName: "Topup Id", field: "topupId" },
      { headerName: "Partner Code", field: "userCode" },
      { headerName: "Partner Name", field: "userName" },
      { headerName: "Amount", field: "amount" },
      { headerName: "Topup Mode", field: "topupModeName" },
      { headerName: "Bene Bank", field: "beneBank" },
      { headerName: "Bene A/c", field: "beneAccount" },
      { headerName: "Ref. No.", field: "tranRef" },
      { headerName: "Remarks", field: "remarks", tooltipField: 'remarks' },
      { headerName: "Reason", field: "reason", tooltipField: 'reason' },
      { headerName: "Status", field: "statusName" },
      { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Last Modified Date", field: "LastModifiedOn", valueFormatter: this.commonService.dateFormatter }
    ];

    this.getBeneBank();
    this.f['beneficiaryAcc'].setValue('-1');
    this.f['status'].setValue('A');
    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
  }

  getBeneBank() {
    this.masterData.listfor = 4;
    this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
      if (result) {
        this.companyAcc = result;
      }
    })
  }

  search() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }
    const payload = {
      "partnerId": 0,
      "userCode": (this.f['partnerCode'].value).toUpperCase(),
      "parentId": 0,
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value),
      "status": this.f['status'].value,
      "topupId": this.f['topupId'].value || 0,
      "beneficiaryAcc": this.f['beneficiaryAcc'].value
    }
    this.walletsrvc.partnerTopupList(payload).subscribe((response: any) => {
      if (response) {
        this.rowData = response;
      }
    });
  }

  openActionItems(data: any, action?: any) {
    if(action == 'D'){
      var FileSaver = require('file-saver');
      var fileName = data.rowData.filePath.split('//')[3];
      this.commonService.downloadFile( data.rowData.filePath).subscribe(response => {
        if(response.status == 404){
          this.toastr.warning(response.title);
          return false;
        }
        FileSaver.saveAs(response, fileName);
      })
    }
    else{
      const modalRef = this.activeModal.open(TopupVerificationModalComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
      const modalInstance: TopupVerificationModalComponent = modalRef.componentInstance;
      modalInstance.action = action;
      modalInstance.rowData = data.rowData;
      modalInstance.caller = this;
    }
  }
}
