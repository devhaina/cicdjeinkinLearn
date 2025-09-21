import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { param } from 'jquery';
import { ToastrService } from 'ngx-toastr';
import { ServiceModel, serviceProp } from 'src/app/core/models/servicemodel';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { BBPSService } from 'src/app/core/services/bbps.service';
import { CommissionSetUpService } from 'src/app/core/services/commission-setup.service';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { BbpsTransactionReceiptComponent } from 'src/app/shared/reports/bbps-transaction-receipt/bbps-transaction-receipt.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-bbps',
  templateUrl: './bbps.component.html',
  styleUrls: ['./bbps.component.css']
})
export class BbpsComponent {
  formGroup: FormGroup;
  submitted = false;
  components: { actionItemsAgGrid: any; };
  currentUser: any;
  categoryList: any;
  billerList: any;
  outletId: string = '422388';
  billerDetails: any;
  isbillFetch: boolean = false;
  billerId: any;
  controls: any;
  billerCategory: any;
  billerName: any;
  fetchForm: FormGroup;
  stringifyPayload: string;
  additionalDetails: any;
  billFetchDetails: any;
  inputParameters: { [k: string]: any } = {};
  inputControls: any[] = [];
  payForm: FormGroup;
  submittedSave: boolean = false;
  @ViewChild("content") modalContent: TemplateRef<any>;
  isDisabled: boolean = false;
  txnResponse: any;
  modalReference: NgbModalRef;
  modalReference1: NgbModalRef;
  partnerDetails: any;
  chargeAmt: any;
  paymentMode: any;
  paymentInfo: any;
  constructor(private formBuilder: FormBuilder, private commonService: CommonService,
    private partnerService: PartnerService, private toastr: ToastrService,
    private auth: AuthenticationService,
    private transactionSrvc: TransactionsService,
    public modal: NgbModal,
    private bbps: BBPSService,
    private partnersrvc: PartnerService,
    private msg: MessageService,
    private commSetup: CommissionSetUpService,) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  ngOnInit() {
    this.chargeAmt = 0;
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      category: ['', [Validators.required]],
      biller: ['', [Validators.required]]
    });
    this.fetchForm = this.formBuilder.group({});
    this.payForm = this.formBuilder.group({
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      amount: ['', [Validators.required, , Validators.pattern(environment.regex.numberAndDecimalOnly)]],
      customerPan: [''],
      remitterName:['']
    })

    this.payForm.get('amount')?.valueChanges.subscribe(value => {
        this.setConditionalValidation(value);
    });

    this.getCategoryList();

    if (this.currentUser) {
      this.getRetailerDetails();
    }
  }

  setConditionalValidation(value: any) {
    const customerPanTypeControl = this.payForm.get('customerPan');
    const remitterNameTypeControl = this.payForm.get('remitterName');
    if (value >= 50000) {
      customerPanTypeControl?.setValidators([Validators.required]);
      customerPanTypeControl?.updateValueAndValidity();
      remitterNameTypeControl?.setValidators([Validators.required]);
      remitterNameTypeControl?.updateValueAndValidity();
    } else {
      customerPanTypeControl?.clearValidators();
      customerPanTypeControl?.setValue('');
      remitterNameTypeControl?.clearValidators();
      remitterNameTypeControl?.setValue('');
    }
  }

  get f() {
    return this.formGroup.controls;
  }

  get ff() {
    return this.fetchForm.controls;
  }

  get fs() {
    return this.payForm.controls;
  }

  getCategoryList() {
    this.bbps.getBillerCategory(this.outletId).subscribe((res: any) => {
      if (res && res?.data != null) {
        this.categoryList = res.data;
      }
    })
  }

  getBillerFromcategory(category: any) {
    this.billerCategory = category;
    this.bbps.getBillerByCategory(category.categoryKey, this.outletId).subscribe((response) => {
      if (response && response.statuscode === 'TXN' && response?.data != null) {
        this.toastr.success(response.status);
        this.billerList = response?.data.records.filter((x: any) => x.billerStatus == 'ACTIVE');
      } else {
        this.toastr.error(response.status);
      }
    })

  }

  Proceed(biller: any) {
    this.billerDetails = '';
    this.f['category'].setValue(this.billerCategory.categoryKey);
    this.f['biller'].setValue(biller.billerId);

    // this.submitted = true;
    // if (this.formGroup.invalid) {
    //   return false;
    // }
    //this.billerCategory = this.categoryList.filter((x: any) => x.categoryKey == this.f['category'].value)[0];
    // this.billerName = this.billerList.filter((x: any) => x.billerId == this.f['biller'].value)[0].billerName;
    // this.billerId = this.f['biller'].value;

    this.billerName = biller.billerName;
    this.billerId = biller.billerId;

    this.bbps.getBillerDetails(this.f['biller'].value, this.outletId).subscribe((response) => {
      if (response && response?.data != null) {
        this.submitted = false;
        if (response.data.fetchRequirement == 'MANDATORY') {
          this.isbillFetch = true;
        } else {
          this.isbillFetch = false;
        }
        this.fetchForm = this.formBuilder.group({});
        this.inputControls=[];
        this.billerDetails = response?.data;
        this.controls = response.data.parameters;
        this.controls.forEach((element: any) => {
          this.fetchForm.addControl(element.name, new FormControl('', [element.mandatory == 1 ? Validators.required : Validators.nullValidator, Validators.pattern(element.regex)]));
        });
        this.setPaymentModeAndInfo();
      }
    })
  }

  fetchBill() {
    this.submitted = true;
    if (this.fetchForm.invalid) {
      return false;
    }
    var initChannals = this.billerDetails.initChannels.filter((x: any) => x.name == 'AGT');
    var paymentMode = this.billerDetails.paymentModes.filter((x: any) => x.name == 'Cash');
    if (initChannals.length == 0) {
      this.toastr.warning('Selected Biller is not Active, Please try later.');
      return false;
    }
    Object.keys(this.fetchForm.controls).forEach(key => {
      this.inputParameters[key] = this.ff[key].value;
      var keyName = this.controls.filter((x: any) => x.name == key);
      if (keyName)
        this.inputControls.push({ key: keyName[0].desc, name: this.ff[key].value });
    });
    const payload = {
      "billerId": this.f['biller'].value,
      "initChannel": "AGT",
      "externalRef": "123TEST",
      "inputParameters": this.inputParameters,
      "deviceInfo": {
        "ip": "103.16.76.112",
        "mac": "BC-BE-33-65-E6-AC"
      },
      "remarks": {
        "param1": 9999999999
      },
      "transactionAmount": 0
    }
    this.stringifyPayload = JSON.stringify(payload);
    const payload1 = {
      "jsonString": this.stringifyPayload.toString()
    }
    this.bbps.fetchBill(payload1).subscribe((response: any) => {
      if (response && response.statuscode == 'TXN') {
        this.billFetchDetails = response.data;
        this.additionalDetails = response.data.AdditionalDetails;
        this.fs['amount'].setValue(this.billFetchDetails.BillAmount);
        // if (this.billerCategory?.categoryKey != 'C10') {
        //   this.fs['amount'].disable();
        // }
        this.fs['amount'].updateValueAndValidity();
        this.getServiceSetupChargeComm();

        this.OpenModel();
      } else {
        this.toastr.warning(response.status);
      }
    })
  }

  Back() {
    this.isbillFetch = false;
    this.billFetchDetails = [];
    this.additionalDetails = [];
  }

  Reset() {
    this.formGroup.reset();
    this.f['category'].setValue('');
    this.f['biller'].setValue('');
    this.submitted = false;
    this.billerCategory = null;
    this.billerList = null;
  }

  numberAndDecimalOnly(event: any): boolean {
    return this.commonService.numberAndDecimalOnly(event);
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  billPay() {
    this.submittedSave = true;
    if (this.payForm.invalid) {
      return false;
    }
    if (this.fs['amount'].value < 10) {
      this.toastr.warning('Recharge amount should be minimum rs. 10.');
      return false;
    }
    this.msg.showMessage('Warning', {
      body: 'are you sure to want to bill pay?',
      callback: this.CallBackMethod,
      caller: this,
      isConfirmation: true,
      btnText: 'Yes',
      cancelBtnText: 'No',
      IsCancel: false
    })
  }

  OpenModel() {
    this.modalReference1 = this.modal.open(this.modalContent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });

  }

  close() {
    this.modalReference1.close();
    this.payForm.reset();
    this.fs['amount'].setValue('');
    this.fs['mobile'].setValue('');
    this.submitted = false;
  }

  submit() {
    // let paymentMode = '';
    // let paymentInfo2: any;
    
    // var cashMode = this.billerDetails.paymentModes.filter((x: any) => x.name == 'Cash')[0];
    // if (!cashMode) {
    //   paymentMode = "Wallet";
    //   paymentInfo2 = {
    //     "Remarks": "WalletPayment",
    //     "WalletName": "DIGISEVA",
    //     "MobileNo": this.currentUser.mobile
    //   };
    // }

    // let paymentMode = "UPI";
    // let paymentInfo = {
    //   "Remarks": "VPA",
    //   "VPA": "DIGISEVA@paytm"
    // };


    const json = {
      "billerId": this.f['biller'].value,
      "externalRef": "",
      "enquiryReferenceId": this.billFetchDetails.enquiryReferenceId,
      "inputParameters": this.inputParameters,
      "initChannel": "AGT",
      "deviceInfo": {
        "terminalId": "12813923",
        "mobile": this.currentUser.mobile,
        "postalCode": "110044",
        "geoCode": "28.6326,77.2175"
      },
      "paymentMode": this.paymentMode,
      "paymentInfo": this.paymentInfo,
      "remarks": {
        "param1": this.fs['mobile'].value
      },
      "transactionAmount": this.fs['amount'].value,
      "customerPan": this.fs['customerPan'].value,
      "remitterDetails": this.fs['remitterName'].value,
    }
    var stringJson = JSON.stringify(json);
    var ServiceProp = new serviceProp();
    var model = new ServiceModel();
    ServiceProp.partnerId = 0;
    ServiceProp.serviceId = environment.ServiceIds.instantpayBBPSServiceId;
    ServiceProp.agencyId = 0;
    ServiceProp.transType = 'D';
    ServiceProp.transDesc = '';
    ServiceProp.transAmt = this.fs['amount'].value
    ServiceProp.transfees = this.chargeAmt;
    ServiceProp.status = 'P';
    ServiceProp.udf1 = this.fs['mobile'].value;
    ServiceProp.udf2 = this.inputControls[0].name;
    ServiceProp.udf3 = this.billerName + '/' + this.billerId;
    ServiceProp.udf4 = '422388';
    ServiceProp.udf5 = this.billFetchDetails?.CustomerName;
    ServiceProp.udf6 = this.billFetchDetails?.BillDueDate;
    ServiceProp.udf7 = '';
    ServiceProp.udf8 = stringJson.toString();
    ServiceProp.transVia = 'W';
    this.isDisabled = true;
    const payload = model.getTransactionpayload(ServiceProp);
    this.transactionSrvc.newTransaction(payload).subscribe({
      next: (response: any) => {
        this.submittedSave = false;
        setTimeout(() => {
          this.isDisabled = false;
        }, 5000);
        if (response && response[0]) {
          this.close();
          this.txnResponse = response[0];
          this.modalReference = this.modal.open(BbpsTransactionReceiptComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
          const modalInstance: BbpsTransactionReceiptComponent = this.modalReference.componentInstance;
          modalInstance.dataList = this.txnResponse;
          modalInstance.consumerNumber = this.inputControls[0].name;
          modalInstance.billFetchDetails = this.billFetchDetails;
          modalInstance.billerName = this.billerName;
          modalInstance.billerId = this.billerId;
          modalInstance.billerCategory = this.billerCategory?.categoryName;
          modalInstance.activeModalNGB = this.modalReference;
        }
      }, error: error => {
        this.isDisabled = false;
      }
    })
  }

  setPaymentModeAndInfo() {
    this.paymentMode = '';
    this.paymentInfo = {};
    //CASH
    const cashMode = this.billerDetails.paymentModes.filter((x: any) => x.name == 'Cash')[0];
    if (cashMode) {
      this.paymentMode = "Cash";
      this.paymentInfo = {
        "Remarks": "CashPayment"
      };
      return;
    }

    //UPI
    const upiMode = this.billerDetails.paymentModes.filter((x: any) => x.name == 'UPI')[0];
    if (upiMode) {
      this.paymentMode = "UPI";
      this.paymentInfo = {
        "Remarks": "VPA",
        "VPA": "DIGISEVA@paytm"
      };
      return;
    }
    //WALLET
    var walletMode = this.billerDetails.paymentModes.filter((x: any) => x.name == 'WALLET')[0];
    if (walletMode) {
      this.paymentMode = "WALLET";
      this.paymentInfo = {
        "Remarks": "AMAZON",
        "VPA": "9911001209"
      };
      return;
    }
  }

  CallBackMethod(modelRef: NgbModalRef, Caller: BbpsComponent) {
    Caller.submit();
  }

  getRetailerDetails() {
    this.partnersrvc.getPartnerDetail(this.currentUser.userCode).subscribe((result: any) => {
      if (result && result.length > 0) {
        this.partnerDetails = result[0];
      }
    })
  }

  getServiceSetupChargeComm() {
    this.chargeAmt = 0;
    if (this.billerCategory.categoryKey == "C15") {
      if (this.fs['amount'].errors) {
        return false;
      }
      this.chargeAmt = this.fs['amount'].value == '' ? '' : this.chargeAmt;

      if (this.fs['amount'].value < 100) {
        this.chargeAmt = '';
        this.toastr.warning('Minimum amount should be Rs. 100');
        return false;
      }
      this.submitted = true;
      const payload = {
        "partnerId": this.currentUser.userId,
        "serviceId": environment.ServiceIds.branchxCCServiceId,
        "serviceGroup": 'CREDITCARD',
        "txnAmount": parseInt(this.fs['amount'].value)
      }
      return this.commSetup.getServiceSetupChargeComm(payload).subscribe((res: any) => {
        this.submitted = false;
        if (res && res.length > 0) {
          this.chargeAmt = res[0].chargeType == 'P' ? res[0].charge1 * this.fs['amount'].value : res[0].charge1;
        } else {
          this.toastr.warning('Charge is not configured for credit card, please contact with support team.');
          this.chargeAmt = '';
        }
      })
    }
  }

}
