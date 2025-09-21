import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import printJS from 'print-js';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';

@Component({
  selector: 'app-pg-agreement',
  templateUrl: './pg-agreement.component.html',
  styleUrls: ['./pg-agreement.component.css']
})
export class PgAgreementComponent {
  currentUser: any;
  partnerDetail: any;
  agreementDate: any;
  day: any;
  month: any;
  year: any;
  constructor(private activeModalNGB: NgbActiveModal,
    private partnerService: PartnerService, private toastr: ToastrService,
    private common: CommonService
  ) {

  }
  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.agreementDate = this.partnerDetail?.pgAgreementDate == null ? new Date() : new Date(this.partnerDetail?.pgAgreementDate);
    this.day = this.common.getweekDay(this.agreementDate.getDay());
    this.month = this.common.getMonthName(this.agreementDate.getMonth());
    this.year = this.agreementDate.getFullYear();
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }
  PrintDiv() {
    var elementId = 'print-section';
    printJS({ printable: elementId, type: 'html', base64: false, targetStyles: ['*'] });
  }

  acceptAgreement() {
    this.partnerService.updatePartnerAgreement(this.currentUser.userId,'PGA').subscribe((res: any) => {
      this.close(false);
    })
  }
}
