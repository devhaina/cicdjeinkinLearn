import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { ServiceModel, serviceProp } from 'src/app/core/models/servicemodel';
import { BharatConnectService } from 'src/app/core/services/bharat-connect/bharat-connect.service';
import { CommonService } from 'src/app/core/services/common.service';
import { MessageService } from 'src/app/core/services/message.service';
import { TransactionsService } from 'src/app/core/services/transactions.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { environment } from 'src/environments/environment';
import { BharatConnectComplaintDialogComponent } from './bharat-connect-complaint-dialog/bharat-connect-complaint-dialog.component';
import { BharatConnectTxnReceiptComponent } from './bharat-connect-txn-receipt/bharat-connect-txn-receipt.component';

@Component({
  selector: 'app-bharat-connect',
  templateUrl: './bharat-connect.component.html',
  styleUrls: ['./bharat-connect.component.css']
})
export class BharatConnectComponent {

  formGroup: FormGroup;
  submitted = false;
  components: { actionItemsAgGrid: any; };
  currentUser: any;
  categoryList: any;
  insuranceCategoryList: any;
  billerList: any;
  outletId: string = '422388';
  billerDetails: any;
  isbillFetch: boolean = false;
  isbillPay: boolean = false;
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
  modalReference2: NgbModalRef;
  requestId: any;
  audio = new Audio();
  searchText='';
  paymentMode: string;
  paymentInfo: {};
  infoName: string;
  infoValue: string;
  constructor(private formBuilder: FormBuilder, private commonService: CommonService,
    private toastr: ToastrService,
    private transactionSrvc: TransactionsService,
    public modal: NgbModal,
    private msg: MessageService,
    private bharatConnectService: BharatConnectService) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  ngOnInit() {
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
    // this.getBillerInfo();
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
    this.bharatConnectService.getBillerCategory().subscribe((res: any) => {
      if (res && res?.data != null) {
        this.categoryList = res.data.filter((x:any)=>x.categoryKey!=="C11");
        this.insuranceCategoryList=res.data.filter((x:any)=>x.categoryKey==="C11")[0].subCategory;
      }
    })
  }

  getBillerInfo() {
    let payload = {
      "billerId": [
        "DUMMY0000DIG08"
      ]
    };
    this.bharatConnectService.getBillerInfo(payload).subscribe((response: any) => {
      if (response) {
        this.submitted = false;
        if (response.billerFetchRequiremet == 'MANDATORY') {
          this.isbillFetch = true;
        } else {
          this.isbillFetch = false;
        }
        this.billerDetails = response;
        this.controls = response.billerInputParams[0].paramsList;
        this.controls.forEach((element: any) => {
          this.fetchForm.addControl(element.paramName, new FormControl('', [element.isOptional === 'false' ? Validators.required : Validators.nullValidator, Validators.pattern(element.regEx)]));
        });

      }
    })
  }

  getBillerFromcategory(category: any) {
    this.billerCategory = category;
    this.bharatConnectService.getBillerByCategory(category.categoryName).subscribe((response) => {
      if (response) {
        this.billerList = response;
      } else {
        this.toastr.error('Somthing went wrong');
      }
    })

  }

  Proceed(biller: any) {

    this.f['category'].setValue(this.billerCategory.categoryKey);
    this.f['biller'].setValue(biller.billerId);
    this.billerName = biller.billerName;
    this.billerId = biller.billerId;

    let payload = {
      "billerId": [
        this.f['biller'].value
      ]
    };

    this.bharatConnectService.getBillerInfo(payload).subscribe((response) => {
      if (!response) {
        this.toastr.error('Somthing went wrong,try again later');
        return;
      }

      if (response) {
        this.submitted = false;
        if (response.billerFetchRequiremet == 'MANDATORY') {
          this.isbillFetch = true;
        } else {
          this.isbillFetch = false;
        }
        this.fetchForm = this.formBuilder.group({});
        this.inputControls=[];
        this.billerDetails = response;
        this.controls = response.billerInputParams[0].paramsList;
        this.controls.forEach((element: any) => {
          this.fetchForm.addControl(element.paramName, new FormControl('', [element.isOptional === 'false' ? Validators.required : Validators.nullValidator, Validators.pattern(element.regEx)]));
        });

        this.setPaymentModeAndInfo();
      }
    })
  }

  setPaymentModeAndInfo() {
    this.paymentMode = '';
    this.paymentInfo = {};

    //CASH
    const cashMode = this.billerDetails.billerPaymentModes.includes('Cash');
    if (cashMode) {
      this.paymentMode = "Cash";
      this.infoName = 'Remarks';
      this.infoValue = 'Received';
      return;
    }

    //UPI
    const upiMode = this.billerDetails.billerPaymentModes.includes('UPI');
    if (upiMode) {
      this.paymentMode = "UPI";
      this.infoName = 'VPA';
      this.infoValue = 'DIGISEVA@paytm';
      return;
    }

    //WALLET
    var walletMode = this.billerDetails.billerPaymentModes.includes('Wallet');
    if (walletMode) {
      this.paymentMode = "WALLET";
      this.infoName = 'AMAZON';
      this.infoValue = '9911001209';
      return;
    }
  }

  fetchBill() {
    this.submitted = true;
    if (this.fetchForm.invalid) {
      return false;
    }
    var initChannals = this.billerDetails.billerPaymentChannels[0].paymentChannelList.filter((x: any) => x.paymentChannelName == 'AGT');
    // var paymentMode = this.billerDetails.billerPaymentModes.filter((x: any) => x.name == 'Cash');
    if (initChannals.length == 0) {
      this.toastr.warning('Selected Biller is not Active, Please try later.');
      return false;
    }
    Object.keys(this.fetchForm.controls).forEach(key => {
      this.inputParameters[key] = this.ff[key].value;
      var keyName = this.controls.filter((x: any) => x.paramName == key);
      if (keyName)
        this.inputControls.push({ paramName: keyName[0].paramName, paramValue: this.ff[key].value });
    });
    const payload = {
      "agentId": "CC01RP55AGTU00000011",
      "billerAdhoc": true,
      "agentDeviceInfo": {
        "ip": "103.16.76.112",
        "initChannel": "AGT",
        "mac": "BC-BE-33-65-E6-AC"
      },
      "customerInfo": {
        "customerMobile": this.currentUser.mobile,
        "customerEmail": this.currentUser.email,
        "customerAdhaar": '',
        "customerPan": ""
      },
      "billerId": this.f['biller'].value,
      "inputParams": {
        "input": this.inputControls
      }
    }

    this.bharatConnectService.fetchBill(payload).subscribe((response: any) => {
      if (response) {
        this.requestId =response.requestId;
        this.billFetchDetails =JSON.parse(response.responseString);
       // this.additionalDetails = response.additionalInfo;
       if(this.billFetchDetails?.billerResponse){
        this.fs['amount'].setValue(this.billFetchDetails?.billerResponse.billAmount/100);
        this.fs['amount'].updateValueAndValidity();
       // this.OpenModel();
        this.isbillFetch=false;
        this.isbillPay=true;
      }else{
        this.toastr.warning(this.billFetchDetails.errorInfo.error[0].errorMessage);
      }
      } else {
        this.toastr.warning('Somthing went wrong, try again later!');
      }
    })
  }

  Back() {
    this.isbillFetch = false;
    this.isbillPay=false;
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
    //this.modalReference1.close();
    this.isbillPay=false;
    this.payForm.reset();
    this.fs['amount'].setValue('');
    this.fs['mobile'].setValue('');
    this.submitted = false;
  }

  submit() {
    let json = {
      "agentId": "CC01RP55AGTU00000011",
      "billerAdhoc": "true",
      "agentDeviceInfo": {
        "ip": "103.16.76.112",
        "initChannel": "AGT",
        "mac": "BC-BE-33-65-E6-AC"
      },
      "customerInfo": {
        "customerMobile": this.currentUser.mobile.toString(),
        "customerEmail": this.currentUser.email,
        "REMITTER_NAME": this.fs['remitterName'].value,
        "customerAdhaar": "",
        "customerPan": this.fs['customerPan'].value,
      },
      "billerId": this.billerId,
      "inputParams": this.billFetchDetails.inputParams,
      "billerResponse": this.billFetchDetails.billerResponse,
      "additionalInfo": this.billFetchDetails?.additionalInfo,
      "amountInfo": {
        "amount": (this.fs['amount'].value*100).toString(),
        "currency": "356",
        "custConvFee": "0",
        "amountTags": []
      },
      "paymentRefId":"CC014288BAAE00063229",
      "paymentMethod": {
        "paymentMode": this.paymentMode,
        "quickPay": "N",
        "splitPay": "N"
      },
      "paymentInfo": {
        "info": [
          {
            "infoName": this.infoName,
            "infoValue": this.infoValue
          }
        ]
      }
    };

    var stringJson = JSON.stringify(json);
    var ServiceProp = new serviceProp();
    var model = new ServiceModel();
    ServiceProp.partnerId = 0;
    ServiceProp.serviceId = environment.ServiceIds.bhartConnectBBPSServiceId;
    ServiceProp.agencyId = environment.ServiceIds.bhartConnectBBPSAgencyId;;
    ServiceProp.transType = 'D';
    ServiceProp.transDesc = '';
    ServiceProp.transAmt = this.fs['amount'].value
    ServiceProp.transfees = this.billerCategory.categoryKey === 'C15' ? 25 : 0;
    ServiceProp.status = 'P';
    ServiceProp.udf1 = this.fs['mobile'].value;
    ServiceProp.udf2 = this.inputControls[0].name;
    ServiceProp.udf3 = this.billerName + '/' + this.billerId;
    ServiceProp.udf4 = '422388';
    ServiceProp.udf5 = this.billFetchDetails?.billerResponse?.customerName;
    ServiceProp.udf6 = this.billFetchDetails?.billerResponse?.dueDate;
    ServiceProp.udf7 = this.requestId;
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
          this.modalReference = this.modal.open(BharatConnectTxnReceiptComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
          const modalInstance: BharatConnectTxnReceiptComponent = this.modalReference.componentInstance;
          modalInstance.dataList = this.txnResponse;
          modalInstance.consumerNumber = this.inputControls[0].name;
          modalInstance.billFetchDetails = {
            CustomerName: this.billFetchDetails?.billerResponse.customerName,
            BillNumber: this.billFetchDetails?.billerResponse.billNumber,
            BillPeriod: this.billFetchDetails?.billerResponse.billPeriod,
            BillDate: this.billFetchDetails?.billerResponse.billDate,
            BillDueDate: this.billFetchDetails?.billerResponse.dueDate,
            BillAmount: this.billFetchDetails?.billerResponse.billAmount,
          };
          
          modalInstance.billerName = this.billerName;
          modalInstance.billerId = this.billerId;
          modalInstance.billerCategory = this.billerCategory?.categoryName;
          modalInstance.activeModalNGB = this.modalReference;

          this.playAudio();
        }
      }, error: error => {
        this.isDisabled = false;
      }
    })
  }

  CallBackMethod(modelRef: NgbModalRef, Caller: BharatConnectComponent) {
    Caller.submit();
  }

  openComplaintDialog(){
    this.modalReference2 = this.modal.open(BharatConnectComplaintDialogComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    const modalInstance: BharatConnectComplaintDialogComponent = this.modalReference2.componentInstance;
    modalInstance.activeModalNGB = this.modalReference2;
  }

  playAudio() {
    this.audio.src = 'assets/audio/BharatConnectMOGO270824.mp3';
    this.audio.load();
    this.audio.play();
  }

}
