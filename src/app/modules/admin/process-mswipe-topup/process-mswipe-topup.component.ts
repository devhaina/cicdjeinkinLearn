import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { MswipePaymentGatewayService } from 'src/app/core/services/mswipe-payment-gateway/mswipe-payment-gateway.service';

@Component({
  selector: 'app-process-mswipe-topup',
  templateUrl: './process-mswipe-topup.component.html',
  styleUrls: ['./process-mswipe-topup.component.css']
})
export class ProcessMswipeTopupComponent {
formGroup!: FormGroup;
  currentUser: any;
  txnData: any;
  submitted = false;

  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService,
    private mswipeService: MswipePaymentGatewayService,
    private toastr: ToastrService) {

  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      transactionId: ['', [Validators.required]]
    });

  }

  get f() {
    return this.formGroup.controls;
  }

  searchTransaction() {
    this.txnData = null;
    this.submitted = true;

    const payload = {
      "txnId": this.f['transactionId'].value
    }
    this.mswipeService.checkTransaction(payload).subscribe((result: any) => {
      if (result.status) {
        this.toastr.success(result.message);
        this.txnData = result.data;
      } else {
        this.toastr.error(result.message);
      }
    })
  }

  processTopup() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }
    const payload = {
      "topupId": this.txnData.topupId,
      "orderId": this.txnData.orderId,
      "transactionId": this.txnData.transactionId,
      "reason": 'Manual',
    }

    this.mswipeService.manualUpdateRazorpayTransaction(payload).subscribe((response: any) => {
      if (response.status) {
        this.toastr.success(response.message);
        this.txnData = null;
        this.f['transactionId'].setValue('');
      } else {
        this.toastr.error(response.message);
      }
    });
  }
}
