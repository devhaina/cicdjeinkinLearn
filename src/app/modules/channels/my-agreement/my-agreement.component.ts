import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import printJS from 'print-js';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';

@Component({
  selector: 'app-my-agreement',
  templateUrl: './my-agreement.component.html',
  styleUrls: ['./my-agreement.component.css']
})
export class MyAgreementComponent {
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
    if(this.currentUser.userType == 1 || this.currentUser.userType == 2 || this.currentUser.userType == 3 || this.currentUser.userType == 7){
        this.getUser();
    }
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }
  PrintDiv() {
    var elementId = this.currentUser.userType === 1 ? 'print-section-one' : this.currentUser.userType == 2 ? 'print-section-two' : 'print-section-three';
    printJS({ printable: elementId, type: 'html', base64: false, targetStyles: ['*'] });
  }

  getUser() {
    this.partnerService.getPartnerDetail(this.currentUser.userCode).subscribe((result: any) => {
      if (result && result.length > 0) {
        this.partnerDetail = result[0];
        this.agreementDate = this.partnerDetail.agreementDate == null ? new Date() : new Date(this.partnerDetail.agreementDate);
        this.day = this.common.getweekDay(this.agreementDate.getDay());
        this.month = this.common.getMonthName(this.agreementDate.getMonth());
        this.year = this.agreementDate.getFullYear();
      }
      else {
        this.toastr.warning('Invalid UserCode or Not Found.');
      }
    })
  }
  acceptAgreement() {
    this.partnerService.updatePartnerAgreement(this.currentUser.userId,'OBA').subscribe((res: any) => {
      this.close(false);
    })
  }
}
