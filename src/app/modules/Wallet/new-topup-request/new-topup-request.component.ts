import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbDatepickerConfig } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { WalletService } from 'src/app/core/services/wallet.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-new-topup-request',
  templateUrl: './new-topup-request.component.html',
  styleUrls: ['./new-topup-request.component.css']
})
export class NewTopupRequestComponent {
  formGroup!: FormGroup;
  historyFormGroup!: FormGroup;
  submitted: any;
  submitted1: any;
  companyAcc: any;
  depositorBank: any
  beneBankDetails: any;
  masterData = { id: 0, status: 'A', listfor: 0 };
  file: File;
  fileName: any;
  imageBase64: any;
  currentUser: any;
  amountInWords: any = '';
  rowData: any;
  columnDefs: any;
  isShowSearchOption: boolean = false;
  constructor(private formBuilder: FormBuilder,
    private commonService: CommonService,
    private toastr: ToastrService,
    private walletsrvc: WalletService
  ) {
  }

  get f() {
    return this.formGroup.controls;
  }

  get _f() {
    return this.historyFormGroup.controls;
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      companyAccount: ['', [Validators.required]],
      depositorBank: ['', Validators.required],
      branchCode: ['', [Validators.required]],
      depositeDate: ['', [Validators.required]],
      transactionMode: ['', [Validators.required]],
      amount: ['', [Validators.required,Validators.pattern(environment.regex.numberOnly)]],
      remarks: ['', [Validators.required]],
      receipt: [''],
      transactionRef: ['', [Validators.required,Validators.pattern(environment.regex.numberOnly)]],
    });
    this.historyFormGroup = this.formBuilder.group({
      toDate: ['', [Validators.required]],
      fromDate: ['', [Validators.required]],
      status: ['', [Validators.required]]
    });
    this.getBeneBank();
    this.getMasterBank();
    this.f['companyAccount'].setValue('-1');
    this.f['depositorBank'].setValue('');
    this.f['transactionMode'].setValue('-1');
    this.f['depositeDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this._f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this._f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.columnDefs = [
      { headerName: "Topup Id", field: "topupId" },
      { headerName: "Partner Code", field: "userCode" },
      { headerName: "Partner Name", field: "userName" },
      { headerName: "Amount", field: "amount" },
      { headerName: "Topup Mode", field: "topupModeName" },
      { headerName: "Bene Bank", field: "beneBank" },
      { headerName: "Bene A/c", field: "beneAccount" },
      { headerName: "Ref. No.", field: "tranRef" },
      { headerName: "Remarks", field: "remarks", tooltipField: 'remarks' },
      { headerName: "Reason", field: "reason", tooltipField: 'reason' },
      { headerName: "Status", field: "statusName" },
      { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Last Modified Date", field: "LastModifiedOn", valueFormatter: this.commonService.dateFormatter }
    ];
  }

  newTopUpRequest() {
    this.submitted = true;
    if (this.formGroup.invalid && this.f['companyAccount'].value != '-1' &&
      this.f['depositorBank'].value != '' && this.f['transactionMode'].value != '-1') {
      return false;
    }
    const payload = {
      "partnerId": this.currentUser.userId,
      "topupType": "C",
      "amount": this.f['amount'].value,
      "topupmode": this.f['transactionMode'].value,
      "beneAccount": this.beneBankDetails[0].accNo,
      "beneBank": this.beneBankDetails[0].bankName,
      "depBank": this.f['depositorBank'].value,
      "depBankBranch": this.f['branchCode'].value,
      "depositeDate": this.commonService.getDateFormat(this.f['depositeDate'].value),
      "tranRef": this.f['transactionRef'].value,
      "remarks": this.f['remarks'].value,
      "filePath": this.imageBase64,
      "userBy": this.currentUser.userCode.trim().toUpperCase()
    }

    this.walletsrvc.partnerTopupRequest(payload).subscribe((response: any) => {
      if (response && response.responseCode =='00') {
        this.toastr.success(response.responseMessage);
        this.formGroup.reset();
        this.resetForm();
        this.beneBankDetails = null;
        this.amountInWords = '';
      }
    });
  }

  getBeneBank() {
    this.masterData.listfor = 4;
    this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
      if (result) {
        this.companyAcc = result;
      }
    })
  }

  getMasterBank() {
    this.masterData.listfor = 9;
    this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
      if (result) {
        this.depositorBank = result;
      }
    })
  }

  getBeneAccountDetails(event: any) {
    this.beneBankDetails = this.companyAcc.filter((x: any) => x.bankId.toString() === event.target.value);
  }

  handleFileInput(files: any) {
    this.file = files.target.files[0];
    if (this.file && this.commonService.isValidFile(this.file.name)) {
      this.fileName = this.file.name;
      var myReader: FileReader = new FileReader();
      myReader.onloadend = (e) => {
        this.imageBase64 = (myReader.result)?.toString().split(',')[1]
      }
      myReader.readAsDataURL(this.file);
    } else {
      this.toastr.warning('Please upload valid file.');
    }
  }

  changeTransactionMode(event: any) {
    if (event.target.value === '1') {
      this.formGroup.controls['receipt'].setValidators([Validators.required]);
    } else {
      this.formGroup.controls['receipt'].removeValidators([Validators.required]);
    }
    this.formGroup.controls['receipt'].updateValueAndValidity();
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  numberToWords(event: any) {
    this.amountInWords = this.commonService.numberToWords(event);
  }

  viewHistory() {
    this.isShowSearchOption = !this.isShowSearchOption;
    this._f['status'].setValue('P');
    this.rowData = [];
  }

  search() {
    this.submitted1 = true;
    if (this.historyFormGroup.invalid) {
      return false;
    }
    const payload = {
      "partnerId": this.currentUser.userId,
      "userCode": this.currentUser.userCode.trim().toUpperCase(),
      "parentId": 0,
      "fromDate": this.commonService.getDateFormat(this._f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this._f['toDate'].value),
      "status": this._f['status'].value,
    }
    this.walletsrvc.partnerTopupList(payload).subscribe((response: any) => {
      if (response) {
        this.rowData = response;
      }
    });
  }

  resetForm() {
    this.f['transactionRef'].setValue('');
    this.f['companyAccount'].setValue('-1');
    this.f['depositorBank'].setValue('');
    this.f['branchCode'].setValue('');
    this.f['depositeDate'].setValue('');
    this.f['transactionMode'].setValue('-1');
    this.f['amount'].setValue('');
    this.f['remarks'].setValue('');
    this.f['receipt'].setValue('');
    this.submitted = false;
  }
}
