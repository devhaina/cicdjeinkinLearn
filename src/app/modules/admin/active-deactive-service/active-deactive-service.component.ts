import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-active-deactive-service',
  templateUrl: './active-deactive-service.component.html',
  styleUrls: ['./active-deactive-service.component.css'],
})
export class ActiveDeactiveServiceComponent {
  status: any = '';
  formGroupSave!: FormGroup;
  currentUser: any;
  isShow: boolean = false;
  isEdit: boolean = false;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  serviceId: any;
  serviceName: any;
  submitted: any;
  masterData = { id: 0, status: 'A', listfor: 3 };
  agencyList: any;
  agencyId = 0;
  components: { actionItemsAgGrid: typeof ActionItemsAgGridComponent };

  constructor(
    private formBuilder: FormBuilder,
    private toastr: ToastrService,
    private commonService: CommonService,
    private transactionsService: TransactionsService
  ) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent,
    };
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.columnDefs = [
      {
        headerName: 'Action',
        field: 'serviceId',
        cellRenderer: 'actionItemsAgGrid',
        cellRendererParams: {
          onClick: this.openActionItems.bind(this),
          label: 'ActiveDeactiveService',
        },
      },
      { headerName: 'Agency', field: 'agencyName' },
      { headerName: 'Service', field: 'serviceName' },
      { headerName: 'Status', field: 'statusName' },
      { headerName: 'TranFeeType', field: 'tranFeeType' },
      { headerName: 'TranFee', field: 'tranFee' },
      { headerName: 'CommFromAgencyType', field: 'commFromAgencyType' },
      { headerName: 'CommFromAgency', field: 'commFromAgency' },
    ];

    this.formGroupSave = this.formBuilder.group({
      status: ['', [Validators.required]],
      tranFee: ['', [Validators.pattern(environment.regex.numberOnly)]],
      marginFromAgency: [
        '',
        [Validators.pattern(environment.regex.numberOnly)],
      ],
    });
    this.getAgencyList();
    this.listServices();
  }

  get fs() {
    return this.formGroupSave.controls;
  }

  showDetailsForm() {
    this.isShow = !this.isShow;
    this.formGroupSave.reset();
    this.isEdit = false;
    this.serviceId = null;
    this.submitted = false;
  }

  listServices() {
    const payload = {
      serviceId: 0,
      agencyId: this.agencyId,
      status: this.status,
    };
    console.log(payload);
    this.transactionsService.listService(payload).subscribe((result) => {
      if (result) {
        console.log(result);
        this.rowData = result;
      }
    });
  }

  saveServices() {
    this.submitted = true;
    if (this.formGroupSave.invalid) {
      return false;
    }
    const payload = {
      serviceId: this.serviceId,
      status: this.fs['status'].value,
      tranFee: this.fs['tranFee'].value,
      commFromAgency: this.fs['marginFromAgency'].value,
      userBy: this.currentUser.userCode,
    };
    this.transactionsService
      .updateService(payload)
      .subscribe((response: any) => {
        if (response.responseCode == '00') {
          this.toastr.success(response.responseMessage);
          this.submitted = false;
          this.showDetailsForm();
          this.listServices();
        }
      });
  }

  openActionItems(data: any, action?: any) {
    this.showDetailsForm();
    this.isEdit = true;
    this.serviceName = data.rowData.serviceName;
    this.serviceId = data.rowData.serviceId;
    this.fs['status'].setValue(data.rowData.status);
    this.fs['tranFee'].setValue(data.rowData.tranFee);
    this.fs['marginFromAgency'].setValue(data.rowData.commFromAgency);
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  numberAndDecimalOnly(event: any): boolean {
    return this.commonService.numberAndDecimalOnly(event);
  }

  getAgencyList() {
    return this.commonService
      .getMasterData(this.masterData)
      .subscribe((response: any) => {
        this.agencyList = response;
      });
  }
}
