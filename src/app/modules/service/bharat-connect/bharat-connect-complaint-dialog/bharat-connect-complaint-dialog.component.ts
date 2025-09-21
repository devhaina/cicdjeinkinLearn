import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { BharatConnectService } from 'src/app/core/services/bharat-connect/bharat-connect.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-bharat-connect-complaint-dialog',
  templateUrl: './bharat-connect-complaint-dialog.component.html',
  styleUrls: ['./bharat-connect-complaint-dialog.component.css']
})
export class BharatConnectComplaintDialogComponent {
  activeModalNGB: any;
  form: FormGroup;
  form2: FormGroup;
  form3: FormGroup;
  submitted: boolean = false;
  submitted2: boolean = false;
  submitted3: boolean = false;
  viewType: number=1;
  complainData:any;
  txnData: any;

  constructor(
    private toastr: ToastrService,
    private formBuilder: FormBuilder,
    private bharatConnectService: BharatConnectService
  ) {

  }

  ngOnInit() {
    this.form = this.formBuilder.group({
      mobile: ['', [Validators.required]],
      billerId: [''],
      agentId: [''],
      complaintType: ['Transaction', [Validators.required]],
      participationType: [''],
      complainDesc: ['', [Validators.required]],
      servReason: [''],
      txnRefId: ['',[Validators.required]],
      complaintDisposition: ['',[Validators.required]],
      fromDate: [''],
      toDate: ['']
    });

    this.form2 = this.formBuilder.group({
      complaintType: ['Transaction', [Validators.required]],
      complaintId: ['', [Validators.required]]
    });

    this.form3 = this.formBuilder.group({
      mobile: [''],
      fromDate: [''],
      toDate: [''],
      txnRefId: ['', [Validators.required]]
    });

    this.form.get('complaintType')?.valueChanges.subscribe(value => {
      this.setConditionalValidation(value);
    });

    this.form.get('participationType')?.valueChanges.subscribe(value => {
      this.setConditionalValidation2(value);
    });
  }

  get f() {
    return this.form.controls;
  }

  get f2() {
    return this.form2.controls;
  }

  get f3() {
    return this.form3.controls;
  }

  setConditionalValidation(complaintType: string) {
    const participationTypeControl = this.form.get('participationType');
    const servReasonControl = this.form.get('servReason');
    const complaintDispositionControl = this.form.get('complaintDisposition');
    const txnRefIdControl = this.form.get('txnRefId');
    const agentIdControl = this.form.get('agentId');
    const billerIdControl = this.form.get('billerId');

    if (complaintType === 'Service') {
      participationTypeControl?.setValidators([Validators.required]);
      servReasonControl?.setValidators([Validators.required]);

      complaintDispositionControl?.clearValidators();
      txnRefIdControl?.clearValidators();
      complaintDispositionControl?.setValue('');
      txnRefIdControl?.setValue('');

    } else if (complaintType === 'Transaction') {
      complaintDispositionControl?.setValidators([Validators.required]);
      txnRefIdControl?.setValidators([Validators.required]);

      participationTypeControl?.clearValidators();
      servReasonControl?.clearValidators();
      participationTypeControl?.setValue('');
      servReasonControl?.setValue('');

      agentIdControl?.clearValidators();
      billerIdControl?.clearValidators();
      agentIdControl?.setValue('');
      billerIdControl?.setValue('');
    }

    complaintDispositionControl?.updateValueAndValidity();
    txnRefIdControl?.updateValueAndValidity();
    participationTypeControl?.updateValueAndValidity();
    complaintDispositionControl?.updateValueAndValidity();
  }

  setConditionalValidation2(participationType: string) {
    const agentIdControl = this.form.get('agentId');
    const billerIdControl = this.form.get('billerId');

    if (participationType === 'AGENT') {
      agentIdControl?.setValidators([Validators.required]);
      billerIdControl?.clearValidators();
      billerIdControl?.setValue('');

    } else if (participationType === 'BILLER') {
      billerIdControl?.setValidators([Validators.required]);
      agentIdControl?.clearValidators();
      agentIdControl?.setValue('');
    }

    agentIdControl?.updateValueAndValidity();
    billerIdControl?.updateValueAndValidity();
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }

  registerComplaint() {
    this.submitted = true;
    if (this.form.invalid) {
      return false;
    }

    this.bharatConnectService.registerComplaint(this.form.value).subscribe((res: any) => {
      this.complainData=res;
      if (res && res?.complaintResponseReason === 'SUCCESS') {
        this.toastr.success('Complaint -' + res.complaintId + ' registered successfully.')
        this.viewType=3;
      } else {
        this.toastr.error(res?.errorInfo.error[0].errorMessage)
      }
    })
  }

  changeView(type:number){
    this.complainData=null;
    this.viewType=type;
  }

  trackComplaint() {
    this.submitted2 = true;
    if (this.form2.invalid) {
      return false;
    }

    this.bharatConnectService.trackComplaint(this.form2.value).subscribe((res: any) => {
      this.complainData=res;
      if (res && res?.complaintResponseCode === '200') {
        this.toastr.success(res.complaintResponseReason)
      } else {
        this.toastr.error(res?.errorInfo.error[0].errorMessage)
      }
    })
  }

  trackTransaction() {
    
    // this.submitted3 = true;
    // if (this.form3.invalid) {
    //   return false;
    // }

    var payload={
      "trackingType":"TRANS_REF_ID",
      "trackingValue":this.f3['txnRefId'].value
    }

    this.bharatConnectService.trackTransactionAsync(payload).subscribe((res: any) => {
      this.complainData=res;
      if (res && res?.responseReason === 'SUCCESS') {
        this.toastr.success('Status fetched successfully.')
        this.txnData=res.txnList[0];
      } else {
        this.toastr.error(res?.errorInfo.error[0].errorMessage)
      }
    })
  }
  
}
