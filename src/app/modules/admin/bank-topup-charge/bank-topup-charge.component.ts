import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';

@Component({
  selector: 'app-bank-topup-charge',
  templateUrl: './bank-topup-charge.component.html',
  styleUrls: ['./bank-topup-charge.component.css']
})
export class BankTopupChargeComponent {

  masterData = { id: 0, status: 'A', listfor: 0 };
  companyAcc: any;
  currentUser: any;
  beneficiaryAcc: any;
  submitted: any;
  isShow: boolean;
  isEdit: boolean;
  chargeId: null;
  formGroupSave!: FormGroup;
  submittedsave: boolean;
  rowData: any;
  columnDefs: any;
  components: { actionItemsAgGrid: any; };
  constructor(private formBuilder: FormBuilder, private commonService: CommonService,
    private partnerservice: PartnerService,
    private toastr: ToastrService) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  get f() {
    return this.formGroupSave.controls;
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.getBeneBank();
    this.beneficiaryAcc = '';
    this.Search();
    this.formGroupSave = this.formBuilder.group({
      beneBank: [''],
      topupMode: [''],
      chargeType: ['', [Validators.required]],
      charge: ['', [Validators.required]],
      status: ['', [Validators.required]],
      remarks: [''],
      minFlatFee:['',[Validators.required]]
    });
    this.columnDefs = [
      {
        headerName: "Action", field: "chargeId", cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'TopupCharge'
        }
      },
      { headerName: "Bank Name", field: "bankName" },
      { headerName: "Topup Mode", field: "topupModeName" },
      { headerName: "Charge Type", field: "chargeType" },
      { headerName: "Charge", field: "chargeValue" },
      { headerName: "Min Flat Fee", field: "minflatFee" },
      { headerName: "Status", field: "statusName" },
      { headerName: "Created On", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Last Modified On", field: "lastUpdatedOn", valueFormatter: this.commonService.dateFormatter }
    ];
    this.f['topupMode'].setValue('');
    this.f['chargeType'].setValue('-1');
    this.f['status'].setValue('A');
  }
  getBeneBank() {
    this.masterData.listfor = 4;
    this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
      if (result) {
        this.companyAcc = result;
      }
    })
  }

  showDetailsForm() {
    this.isShow = !this.isShow;
    this.isEdit = false;
    this.chargeId = null;
    this.submitted = false;
    this.submittedsave = false;
    this.formGroupSave.reset();
    this.f['beneBank'].setValue('');
    this.f['beneBank'].enable();
    this.f['topupMode'].setValue('');
    this.f['chargeType'].setValue('-1');
    this.f['status'].setValue('A');
    this.f['minFlatFee'].setValue('');
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }
  saveTopupCharge() {
    this.submittedsave = true;
    if (this.formGroupSave.invalid) {
      return false;
    }
    var chargeType = this.f['chargeType'].value;
    var charge = this.f['charge'].value;
    if (chargeType == 'P' && charge > 100) {
      this.toastr.warning('Charge Type cannot greater then 100%.');
      return false;
    }

    // const payload = {
    //   "chargeId": this.isEdit == true ? this.chargeId : 0,
    //   "beneBankId": this.f['beneBank'].value,
    //   "topupMode": this.f['topupMode'].value,
    //   "chargeType": this.f['chargeType'].value,
    //   "charge": chargeType == 'P' ? charge / 100 : charge,
    //   "status": this.f['status'].value,
    //   "remarks": this.f['remarks'].value,
    //   "createdBy": this.currentUser.userCode.toUpperCase(),
    // }
    const payload = {
      "chargeId": this.isEdit == true ? this.chargeId : 0,
      "chargeType": this.f['chargeType'].value,
      "chargeValue": chargeType == 'P' ? charge / 100 : charge,
      "minflatFee": this.f['minFlatFee'].value || 0,
      "status": this.f['status'].value,
      "userBy": this.currentUser.userCode.toUpperCase()
    }
    this.partnerservice.AddModifyTopupCharge(payload).subscribe((response: any) => {
      if (response.responseCode == '00') {
        this.toastr.success(response.responseMessage);
        this.submittedsave = false;
        this.showDetailsForm();
        this.Search();
      }
    })
  }

  Search() {
    this.partnerservice.TopupChargeList(this.beneficiaryAcc).subscribe((response: any) => {
      this.rowData = response;
    })
  }

  openActionItems(data: any, action?: any) {

    this.showDetailsForm();
    this.isEdit = true;
    this.chargeId = data.rowData.chargeId;
    this.f['beneBank'].setValue(data.rowData.beneBankId);
    this.f['beneBank'].disable();
    this.f['topupMode'].setValue(data.rowData.topupmode);
    this.f['topupMode'].disable();
    this.f['chargeType'].setValue(data.rowData.chargeType);
    this.f['charge'].setValue(data.rowData.chargeValue);
    this.f['status'].setValue(data.rowData.status);
    this.f['remarks'].setValue(data.rowData.remarks);
    this.f['minFlatFee'].setValue(data.rowData.minflatFee);
  }

}
