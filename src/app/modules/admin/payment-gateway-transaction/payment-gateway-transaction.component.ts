import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { RazorpayGatewayService } from 'src/app/core/services/razorpay-gateway/razorpay-gateway.service';

@Component({
  selector: 'app-payment-gateway-transaction',
  templateUrl: './payment-gateway-transaction.component.html',
  styleUrls: ['./payment-gateway-transaction.component.css']
})
export class PaymentGatewayTransactionComponent {

  formGroup!: FormGroup;
  currentUser: any;
  txnData: any;
  submitted = false;

  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService,
    private razorpayGatewayService: RazorpayGatewayService,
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
      "transactionId": this.f['transactionId'].value
    }
    this.razorpayGatewayService.getRazorpayTransactionDetail(payload).subscribe((result: any) => {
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

    this.razorpayGatewayService.manualUpdateRazorpayTransaction(payload).subscribe((response: any) => {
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
