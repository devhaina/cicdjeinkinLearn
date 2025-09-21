import { Component } from '@angular/core';
import { NgbActiveModal, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { PgCommissionSetupService } from 'src/app/core/services/pg-commission-setup/pg-commission-setup.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';

@Component({
  selector: 'app-pg-commission-charge-modal',
  templateUrl: './pg-commission-charge-modal.component.html',
  styleUrls: ['./pg-commission-charge-modal.component.css']
})
export class PgCommissionChargeModalComponent {
  serviceId: any;
  columnDefs: any;
  components: any;
  currentUser: any;
  chargeData: any;

  constructor(private toastr: ToastrService,
    private commissionService: PgCommissionSetupService,
    private activeModalNGB: NgbActiveModal,
  ) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');

    this.columnDefs = [
      { headerName: "Bank Name", field: "bankName"},
      { headerName: "CC Type", field: "cardType" },
      { headerName: "Charge(%)", field: "charge" }
    ];

    //this.getPgCharges();
  }

  getPgCharges() {

    let payload = {
      userId: this.currentUser.userId,
      serviceId: this.serviceId
    };

    this.commissionService.getPGLabCommissionForChart(payload).subscribe((result: any) => {
      if (result.status) {
        this.chargeData = result.data;
      } else {
        this.toastr.error(result.message)
      }
    });
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }
}
