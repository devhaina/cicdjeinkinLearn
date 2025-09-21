import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommissionSetUpService } from 'src/app/core/services/commission-setup.service';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-import-pg-comm-setup',
  templateUrl: './import-pg-comm-setup.component.html',
  styleUrls: ['./import-pg-comm-setup.component.css']
})
export class ImportPgCommSetupComponent {
  btnStyleRW: string = 'btn1';
  btnStyleIM: string = '';
  components: { actionItemsAgGrid: typeof ActionItemsAgGridComponent; };
  submitted: any;
  submittedSave: any;
  formGroup!: FormGroup;
  formGroupSave!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  isAddComm: any = false;
  @ViewChild("content") modalContent: TemplateRef<any>;
  modalHeader: string;
  btnText: string;
  isEdit: boolean = false;
  searchResult: any;
  userCode: any = '';
  userName: any = '';
  constructor(private formBuilder: FormBuilder,
    private toastr: ToastrService, private commonService: CommonService,
    private commissionsrvc: CommissionSetUpService,
    private modal: NgbModal,
    private partnersrvc: PartnerService) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  ngOnInit() {

    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      userCode: ['']
    });

    this.formGroupSave = this.formBuilder.group({
      chargeType: ['', [Validators.required]],
      charge: ['', [Validators.required]],
      marginType: ['', [Validators.required]],
      retailerComm: ['', [Validators.required]],
      distComm: ['', [Validators.required]],
      superdistComm: ['', [Validators.required]],
      remarks: ['', [Validators.required]]
    });

    this.fs['chargeType'].setValue('P');
    this.fs['marginType'].setValue('P');

    this.columnDefs = [
      {
        headerName: "Action", field: "slabId", width: 40, cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'PGCommissionList'
        }
      },
      { headerName: "Partner Code", field: "userCode" },
      { headerName: "User Name", field: "userName" },
      { headerName: "Charge Type", field: "chargeType" },
      { headerName: "Charge", field: "charge1" },
      { headerName: "Margin Type", field: "marginType" },
      { headerName: "Retailer Margin", field: "retailerMargin" },
      { headerName: "Distributer Margin", field: "distMargin" },
      { headerName: "Super Dstributer Margin", field: "superDistMargin" },
      { headerName: "Discription", field: "descriptions" },
      { headerName: "Created Date", field: "createdOn" },
      { headerName: "Created By", field: "createdBy" },
      { headerName: "Modified Date", field: "lastModifiedOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Modified By", field: "lastModifiedBy" }
    ];

  }

  onServiceClick(btnType: any) {
    this.btnStyleRW = '';
    this.btnStyleIM = '';
    if (btnType == 'RW') {
      this.btnStyleRW = 'btn1';
    }
    else {
      this.btnStyleIM = 'btn1';
    }
  }
  search() {
    this.getCommissionList();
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
      "userCode": this.f['userCode'].value.toUpperCase() || '',
      "serviceId": 0,
      "commTypeId": "",
      "regionId": "",
      "serviceGroup": "PG"
    }
    this.commissionsrvc.getCommissionList(payload).subscribe((result: any) => {
      if (result) {
        this.rowData = result;
      }
    });

  }

  openActionItems(data: any, action?: any) {
    this.OpenModel(data.rowData, action);
  }

  updateServiceCommission() {
    var data = this.searchResult;
    this.submittedSave = true;
    this.submitted = true;
    if (this.formGroupSave.invalid) {
      return false;
    }
    if (this.formGroup.invalid) {
      return false;
    }
    if(this.fs['marginType'].value == 'P'){
      var comm = (parseFloat(this.fs['retailerComm'].value) || 0) + (parseFloat(this.fs['distComm'].value) || 0) + (parseFloat(this.fs['superdistComm'].value) || 0);
      if(comm >100){
        this.toastr.warning('Retailer + Distributer + Super Distributer ' + 'margin cannot be more than 100.');
        return false;
      }
    }

    const payload = {
      "slabId": this.isEdit == true ? data.slabId : 0,
      "userCode": this.isEdit == true ? data.userCode : this.f['userCode'].value,
      "serviceId": this.isEdit == true ? data.serviceId : environment.ServiceIds.pgServiceId,
      "serviceName": '',
      "commTypeId": 0,
      "commTypeName": '',
      "regionId": 0,
      "regionName": '',
      "serviceGroup": '',
      "descriptions": this.fs['remarks'].value,
      "minAmt": 0,
      "maxAmt": 0,
      "chargeType": this.fs['chargeType'].value,
      "charge1":  this.fs['charge'].value,
      "charge2": 0,
      "marginType": this.fs['marginType'].value,
      "retailerMargin": this.fs['retailerComm'].value,
      "distMargin": this.fs['distComm'].value,
      "superDistMargin": this.fs['superdistComm'].value,
      "createdOn": '',
      "createdBy": '',
      "lastModifiedOn": '',
      "lastModifiedBy": this.currentUser.userBy,
      "reqType": 'P'
    }

    return this.commissionsrvc.updateServiceCommission(payload).subscribe((response: any) => {
      if (response && response.responseCode == '00') {
        this.toastr.success(response.responseMessage);
        this.formGroupSave.reset();
        this.fs['chargeType'].setValue('P');
        this.fs['marginType'].setValue('P');
        this.submittedSave = false;
        this.submitted = false;
        this.isEdit = false;
        this.close();
        this.search();
      } else {
        this.toastr.warning('something wet wrong.');
      }
    })
  }

  async OpenModel(data: any, action: any) {
    if (action == 'edit') {
      this.searchResult = data;
      this.userCode = data.userCode;
      this.userName = data.userName;
      this.isEdit = true;
      this.btnText = 'Update';
      this.fs['chargeType'].setValue(data.chargeType);
      this.fs['charge'].setValue(data.charge1);
      this.fs['marginType'].setValue(data.marginType);
      this.fs['retailerComm'].setValue(data.retailerMargin);
      this.fs['distComm'].setValue(data.distMargin);
      this.fs['superdistComm'].setValue(data.superDistMargin);
      this.fs['remarks'].setValue(data.descriptions);
      this.modalHeader = 'Edit Existing PG Charge/Commission';
    } else {
      this.isEdit = false;
      this.btnText = 'Save';
      this.modalHeader = 'Add New PG Charge/Commission';
      this.submitted = true;
      if (this.isEdit == false) {
        this.f['userCode'].setValidators([Validators.required]);
        this.f['userCode'].updateValueAndValidity();
      }
      if (this.formGroup.invalid) {
        return false;
      }
      await this.listUser(this.f['userCode'].value);
    }
    this.modal.open(this.modalContent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
  }

  back() {
    this.formGroupSave.reset();
    this.modal.dismissAll();
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  numberAndDecimalOnly(event: any): boolean {
    return this.commonService.numberAndDecimalOnly(event);
  }

  close() {
    this.formGroupSave.reset();
    this.modal.dismissAll();
  }

  listUser(usercode: any) {
    const payload = {
      "userId": 0,
      "userCode": usercode.trim(),
      "userType": 3,
      "parentId": 0,
      "status": "A"
    }
    this.partnersrvc.getUserList(payload).subscribe((response: any) => {
      if (response && response.length > 0) {
        this.userCode = response[0].userCode;
        this.userName = response[0].userName;
      }
    })
  }
}
