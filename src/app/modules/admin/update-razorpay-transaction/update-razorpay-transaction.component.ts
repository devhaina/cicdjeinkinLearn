import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { RazorpayGatewayService } from 'src/app/core/services/razorpay-gateway/razorpay-gateway.service';

@Component({
  selector: 'app-update-razorpay-transaction',
  templateUrl: './update-razorpay-transaction.component.html',
  styleUrls: ['./update-razorpay-transaction.component.css']
})
export class UpdateRazorpayTransactionComponent {
  topupDetails: any;
  formGroup!: FormGroup;
  submitted = false;

  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService,
    private razorpayGatewayService: RazorpayGatewayService,
    private toastr: ToastrService,
    public activeModal: NgbActiveModal) {
  }

  ngOnInit() {
    console.log(this.topupDetails)
    this.formGroup = this.formBuilder.group({
      transactionId: ['', Validators.required],
      reason: ['', Validators.required]
    });
  }

  get f() {
    return this.formGroup.controls;
  }

  resetForm() {
    this.f['transactionId'].setValue('');
    this.f['reason'].setValue('');

    this.submitted = false;
  }

  updateTransaction() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }
    const payload = {
      "topupId": this.topupDetails.topupId,
      "orderId": this.topupDetails.orderId,
      "transactionId": this.f['transactionId'].value,
      "reason": this.f['reason'].value,
    }

    this.razorpayGatewayService.manualUpdateRazorpayTransaction(payload).subscribe((response: any) => {
      if (response.status) {
        this.toastr.success(response.message);
        this.activeModal.close();
      } else {
        this.toastr.error(response.message);
      }
    });
  }
}
