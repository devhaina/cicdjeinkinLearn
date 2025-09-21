import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbDatepickerConfig, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { AdharvalidatorService } from 'src/app/core/services/adharvalidator.service';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { AddDocumentComponent } from '../add-document/add-document.component';
import { EkycVerificationComponent } from '../ekyc-verification/ekyc-verification.component';

@Component({
  selector: 'app-partner-verification',
  templateUrl: './partner-verification.component.html',
  styleUrls: ['./partner-verification.component.css']
})
export class PartnerVerificationComponent {
  searchFormGroup: FormGroup;
  currentUser: any;
  submitted: any = false;
  isShowDetail: boolean = false;
  rowData: any; columnDefs: ({ headerName: string; field: string; width: number; cellRenderer: string; cellRendererParams: { onClick: any; label: string; }; tooltipField?: undefined; valueFormatter?: undefined; } | { headerName: string; field: string; width?: undefined; cellRenderer?: undefined; cellRendererParams?: undefined; tooltipField?: undefined; valueFormatter?: undefined; } | { headerName: string; field: string; tooltipField: string; width?: undefined; cellRenderer?: undefined; cellRendererParams?: undefined; valueFormatter?: undefined; } | { headerName: string; field: string; valueFormatter: (params: any, format?: any) => string; width?: undefined; cellRenderer?: undefined; cellRendererParams?: undefined; tooltipField?: undefined; })[];
  components: { actionItemsAgGrid: any; };
  partnerDetails: any;
  status: any;
  reason: any;
  panVerified: any = '';
  modalReference: NgbModalRef;
  userTypeList = [1,2,3];
  constructor(private formBuilder: FormBuilder,
    private commonService: CommonService,
    private config: NgbDatepickerConfig,
    private toastr: ToastrService,
    private adharsrvc: AdharvalidatorService,
    private partnersrvc: PartnerService,
    public activeModal: NgbModal) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  get f() {
    return this.searchFormGroup.controls;
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');

    this.searchFormGroup = this.formBuilder.group({
      usertype: [3, [Validators.required]],
      partnerCode: [''],
      status: ['']
    });
    this.f['status'].setValue('');
    this.columnDefs = [
      {
        headerName: "Action", field: "accountId", width: 60, cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'PartnerVerification'
        }
      },
      { headerName: "Partner Code", field: "userCode" },
      { headerName: "Partner Name", field: "userName",tooltipField:"userName" },
      { headerName: "Parent Code", field: "pUserCode" },
      { headerName: "Parent Name", field: "pUserName",tooltipField:"pUserName" },
      { headerName: "Email", field: "email",tooltipField:"email" },
      { headerName: "Mobile", field: "mobile" },
      { headerName: "District", field: "compDistName" },
      { headerName: "State", field: "compStateName" },
      { headerName: "Status", field: "statusName" },
      { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Last Modified Date", field: "LastModifiedOn", valueFormatter: this.commonService.dateFormatter }
    ];
  }

  search() {
    this.submitted = true;
    if (this.searchFormGroup.invalid) {
      return false;
    }

    const payload = {
      "partnerId": 0,
      "userCode": (this.f['partnerCode'].value).toUpperCase(),
      "parentId": 0,
      "fromDate": '',
      "toDate": '',
      "status": this.f['status'].value,
      "autoId": 0,
      "mdParentId": 0,
      "userType": this.f['usertype'].value,
      "reqType": "D"
    }
    this.partnersrvc.searchPartnerDetail(payload).subscribe(response => {
      if (response) {
        this.rowData = response;
        this.submitted = false;
      }
    })
  }

  openActionItems(data: any, action?: any) {
    this.partnerDetails = data.rowData;
    this.status = data.rowData.status;
    this.reason = data.rowData.reasons;
    this.isShowDetail = true;
  }

  viewDocuments() {
    const modalRef = this.activeModal.open(AddDocumentComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    const modalInstance: AddDocumentComponent = modalRef.componentInstance;
    modalInstance.partnerId = this.partnerDetails.partnerId;
    modalInstance.partnerName = this.partnerDetails.userName;
    modalInstance.partnerCode = this.partnerDetails.userCode;
    modalInstance.userBy = this.currentUser.userCode.toUpperCase();
  }

  EKYCStatus(){
    this.modalReference = this.activeModal.open(EkycVerificationComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    const modalInstance: EkycVerificationComponent = this.modalReference.componentInstance;
    modalInstance.partnerDetails = this.partnerDetails;
    modalInstance.activeModalNGB = this.modalReference;
    modalInstance.isNotBackendUser = this.userTypeList.includes(this.partnerDetails.userType);
  }

  back() {
    this.isShowDetail = !this.isShowDetail;
    this.panVerified =''
  }

  verifyPartner() {
    if (this.status == '') {
      this.submitted = true;
      return false;
    }
    this.submitted = false;
    const payload = {
      "userId": this.partnerDetails.partnerId,
      "status": this.status,
      "reason": this.reason,
      "userBy": this.currentUser.userCode.toUpperCase()
    }
    this.partnersrvc.changePartnerStatus(payload).subscribe((response: any) => {
      if (response?.responseCode == '00') {
        this.toastr.success(response?.responseMessage);
        this.status = '';
        this.reason = '';
        this.back();
        this.search();
      }
    })
  }
  verifyPAN(){
    if(this.partnerDetails?.panCard){
      this.partnersrvc.verifyPAN(this.partnerDetails?.panCard,this.partnerDetails?.userCode).subscribe((res:any)=>{
        this.panVerified = res.panName;
      })
    }
  }
}
