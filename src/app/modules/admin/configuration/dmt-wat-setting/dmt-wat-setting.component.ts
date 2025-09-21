import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { last } from 'rxjs';
import { CommonService } from 'src/app/core/services/common.service';
import { DmtPayoutService } from 'src/app/core/services/dmt-payout/dmt-payout.service';
import { MessageService } from 'src/app/core/services/message.service';
import { TransferCcService } from 'src/app/core/services/transfer-cc/transfer-cc.service';

@Component({
  selector: 'app-dmt-wat-setting',
  templateUrl: './dmt-wat-setting.component.html',
  styleUrls: ['./dmt-wat-setting.component.css'],
})
export class DmtWatSettingComponent {
  formGroup!: FormGroup;
  serviceList: any;
  submitted = false;
  currentUser: any;
  constructor(
    private formBuilder: FormBuilder,
    private commonService: CommonService,
    private toastr: ToastrService,
    private msg: MessageService,
    private modal: NgbModal,
    private transferCcService: TransferCcService,
    private dmtPayoutService: DmtPayoutService
  ) {}

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.initializeForm();
    this.getServicesForTransferCc();
    this.getDMTPeyoutPaymentMethod();
  }

  initializeForm() {
    this.formGroup = this.formBuilder.group({
      paymentMethod: ['', Validators.required],
    });
  }
  get fg() {
    return this.formGroup.controls;
  }
  getServicesForTransferCc() {
    this.transferCcService
      .getServicesForTransferCc()
      .subscribe((result: any) => {
        if (result) {
          this.serviceList = result;
          this.serviceList = this.serviceList.filter(
            (s: any) =>
              s.agencyGroup === 'WALLETTOAC' && [40, 12].includes(s.serviceId)
          );
        }
      });
  }

  getSelectedPaymentMethod() {
    const selectedMethod = this.formGroup.get('paymentMethod')?.value;
    console.log('Selected method:', selectedMethod);

    return selectedMethod;
  }

  getDMTPeyoutPaymentMethod() {
    {
      this.dmtPayoutService
        .getDmtPayoutPaymentMethod({ serviceType: 'DMTPAYOUTWTA' })
        .subscribe((result: any) => {
          if (result) {
            // console.log('DMT Payout Payment Method:', result);
            // console.log(result[0]?.serviceId);
            this.fg['paymentMethod'].setValue(result[0]?.serviceId);
          }
        });
    }
  }

  saveUpdateDMTSetting() {
    this.submitted = true;
    if (this.formGroup.valid) {
     // console.log('Selected method:', this.formGroup.value.paymentMethod);
      this.dmtPayoutService
        .saveDmtPayoutPaymentMethod({
          serviceType: 'DMTPAYOUTWTA',
          serviceId: this.formGroup.value.paymentMethod,
          isActive: true,
          lastModifiedBy: this.currentUser.userCode,
        })
        .subscribe({
          next: (result: any) => {
            if (result) {
              this.toastr.success('DMT WTA Setting saved successfully');
            }
          },
          error: (err) => {
            console.error('Error while saving DMT WTA Setting:', err);
            this.toastr.error('Something went wrong. Please try again later.');
          },
          complete: () => {
            console.log('Save DMT Payout Payment Method request completed');
          },
        });
    } else {
      console.log('Form is invalid');
      this.toastr.error('Form is invalid');
    }
    // this.toastr.success('DMT WAT Setting saved successfully');
  }
}
