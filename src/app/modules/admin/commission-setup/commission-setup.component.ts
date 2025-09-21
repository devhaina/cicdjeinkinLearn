import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommissionSetUpService } from 'src/app/core/services/commission-setup.service';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-commission-setup',
  templateUrl: './commission-setup.component.html',
  styleUrls: ['./commission-setup.component.css']
})
export class CommissionSetupComponent {
  masterData = { id: 0, status: '', listfor: 5 };
  components: { actionItemsAgGrid: typeof ActionItemsAgGridComponent; };
  submitted: any;
  submittedSave: any;
  formGroup!: FormGroup;
  formGroupSave!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefsDMT: any;
  columnDefsAEPS: any;
  columnDefsWTOA: any;
  regionList: any;
  marginTypeList: any;
  commissionList: any;
  serviceList: any;
  DMTService: any;
  WalletToAccService: any;
  WalletToAccService3: any;
  AEPSService: any;
  editedData: any;
  CreditService: any;

  constructor(private formBuilder: FormBuilder,
    private toastr: ToastrService, private commonService: CommonService,
    private commissionsrvc: CommissionSetUpService,
    private msg: MessageService) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      marginType: ['', Validators.required],
      region: ['', Validators.required]
    });
    this.columnDefsDMT = [
      {
        headerName: "Action", field: "slabId", width: 40, cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'CommissionList'
        }
      },
      { headerName: "Margin Type", field: "commTypeName" },
      { headerName: "Region", field: "regionName" },
      { headerName: "Service", field: "serviceName" },
      { headerName: "Min Amt.", field: "minAmt" },
      { headerName: "Max Amt.", field: "maxAmt" },
      { headerName: "Charge Type", field: "chargeType"},
      { headerName: "Charge", field: "charge1" },
      { headerName: "Margin (F/P)", field: "chargeType"},
      { headerName: "Retailer Margin", field: "retailerMargin", editable: true, singleClickEdit: true },
      { headerName: "Distributer Margin", field: "distMargin", editable: true, singleClickEdit: true },
      { headerName: "Super Dstributer Margin", field: "superDistMargin", editable: true, singleClickEdit: true },
      { headerName: "Discription", field: "descriptions", editable: true, singleClickEdit: true },
      { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Created By", field: "createdBy" },
      { headerName: "Modified Date", field: "lastModifiedOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Modified By", field: "lastModifiedBy" }
    ];
    this.columnDefsAEPS = [
      {
        headerName: "Action", field: "slabId", width: 40, cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'CommissionList'
        }
      },
      { headerName: "Margin Type", field: "commTypeName" },
      { headerName: "Region", field: "regionName" },
      { headerName: "Service", field: "serviceName" },
      { headerName: "Min Amt.", field: "minAmt" },
      { headerName: "Max Amt.", field: "maxAmt" },
      { headerName: "Margin (F/P)", field: "marginType" },
      { headerName: "Retailer Margin", field: "retailerMargin", editable: true, singleClickEdit: true},
      { headerName: "Distributer Margin", field: "distMargin", editable: true, singleClickEdit: true },
      { headerName: "Super Dstributer Margin", field: "superDistMargin", editable: true, singleClickEdit: true },
      { headerName: "Discription", field: "descriptions", editable: true, singleClickEdit: true },
      { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Created By", field: "createdBy" },
      { headerName: "Modified Date", field: "lastModifiedOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Modified By", field: "lastModifiedBy" }
    ];
    this.columnDefsWTOA = [
      {
        headerName: "Action", field: "slabId", width: 40, cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'CommissionList'
        }
      },
      { headerName: "Margin Type", field: "commTypeName" },
      { headerName: "Region", field: "regionName" },
      { headerName: "Service", field: "serviceName" },
      { headerName: "Min Amt.", field: "minAmt" },
      { headerName: "Max Amt.", field: "maxAmt" },
      { headerName: "Charge Type", field: "chargeType" },
      { headerName: "IMPS Charge", field: "charge1", editable: true, singleClickEdit: true },
      { headerName: "NEFT Charge", field: "charge2", editable: true, singleClickEdit: true },
      { headerName: "Margin (F/P)", field: "marginType" },
      { headerName: "Retailer Margin", field: "retailerMargin", editable: true, singleClickEdit: true },
      { headerName: "Distributer Margin", field: "distMargin", editable: true, singleClickEdit: true },
      { headerName: "Super Dstributer Margin", field: "superDistMargin", editable: true, singleClickEdit: true },
      { headerName: "Discription", field: "descriptions", editable: true, singleClickEdit: true },
      { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Created By", field: "createdBy" },
      { headerName: "Modified Date", field: "lastModifiedOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Modified By", field: "lastModifiedBy" }
    ];


    this.getMarginTypeList();
    this.getRegionList();
  }


  getMarginTypeList() {
    this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
      if (result.length) {
        this.marginTypeList = result;
      }
    });
  }
  getRegionList() {
    this.masterData.listfor = 14;
    this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
      if (result) {
        this.regionList = result;
      }
    });
  }

  get f() {
    return this.formGroup.controls;
  }

  get fs() {
    return this.formGroupSave.controls;
  }

  getCommissionList() {
    const payload = {
      "slabId": 0,
      "serviceId": 0,
      "commTypeId": this.f['marginType'].value,
      "regionId": this.f['region'].value,
      "serviceGroup": ""
    }
    this.commissionsrvc.getCommissionList(payload).subscribe((result: any) => {
      if (result) {
        this.rowData = result;
        this.DMTService = this.rowData.filter((x: any) => x.serviceGroup == 'DMT');
        this.WalletToAccService = this.rowData.filter((x: any) => x.serviceGroup == 'WALLETTOAC' && x.serviceId == environment.ServiceIds.wallettoacServiceId);
        this.WalletToAccService3 = this.rowData.filter((x: any) => x.serviceGroup == 'WALLETTOAC' && x.serviceId == environment.ServiceIds.goPaywallettoacServiceId);
        this.AEPSService = this.rowData.filter((x: any) => x.serviceGroup == 'AEPS');
        this.CreditService = this.rowData.filter((x: any) => x.serviceGroup == 'CREDITCARD');
      }
    });

  }

  search() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }
    this.getCommissionList();
  }

  openActionItems(data: any, action?: any) {
    this.editedData = data.rowData;
    this.msg.showMessage('Warning', {
      body: 'are you sure to want to continue to save changes?',
      callback: this.CallBackMethod,
      caller: this,
      isConfirmation: true,
      btnText: 'Yes',
      cancelBtnText: 'No',
      IsCancel: false
    });
  }

  CallBackMethod(modelRef: NgbModalRef, Caller: CommissionSetupComponent) {
    Caller.updateServiceCommission(Caller.editedData);
  }

  updateServiceCommission(data:any){
    if(data.serviceGroup.toUpperCase() == 'DMT'){
      var comm = (parseFloat(data.retailerMargin) || 0) + (parseFloat(data.distMargin) || 0) + (parseFloat(data.superDistMargin) || 0);
      if(comm >100){
        this.toastr.warning('Retailer + Distributer + Super Distributer ' + 'margin cannot be more than 100.');
        return false;
      }
    }
    const payload = {
      "slabId": data.slabId,
      "userCode": '',
      "serviceId": data.serviceId,
      "serviceName": data.serviceName,
      "commTypeId": data.commTypeId,
      "commTypeName": data.commTypeName,
      "regionId": data.regionId,
      "regionName": data.regionName,
      "serviceGroup": data.serviceGroup,
      "descriptions": data.descriptions,
      "minAmt": data.minAmt,
      "maxAmt": data.maxAmt,
      "chargeType": data.chargeType,
      "charge1": data.charge1,
      "charge2": data.charge2,
      "marginType": data.marginType,
      "retailerMargin": data.retailerMargin,
      "distMargin": data.distMargin,
      "superDistMargin": data.superDistMargin,
      "createdOn": data.createdOn,
      "createdBy": data.createdBy,
      "lastModifiedOn": data.lastModifiedOn,
      "lastModifiedBy": this.currentUser.userBy,
      "reqType": 'U'
    }

    return this.commissionsrvc.updateServiceCommission(payload).subscribe((response:any)=>{
      if(response && response.responseCode == '00'){
        this.toastr.success(response.responseMessage);
        this.search();
      }else{
        this.toastr.warning('something wet wrong.');
      }
    })

  }
}

