import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import { CompliantsService} from 'src/app/core/services/complaints.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-new-complaint',
  templateUrl: './new-complaint.component.html',
  styleUrls: ['./new-complaint.component.css']
})
export class NewComplaintComponent {
  formGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  submitted = false;
  dateInvalid: boolean = false;
  total = 0;
  partnerData: any;
  partnerListReqData = { partnerId: 0, userCode: "", userType: 0, parentId: 0, sParentId: 0, status: "", fromDate: "", toDate: "",reqType:""};
  complainTxnData: any = [];
  tranListReq = {tranId: 0, userCode: "", serviceId: 0, status : "", fromDate: "", toDate: ""};
  file: File;
  fileName: any;
  imageBase64: any;
  isShowOption: boolean = false;
  isFileUploaded : any = "N";
  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService,
    private reportsService : ReportsService,
    private compliantsService: CompliantsService,
    private toastr: ToastrService) {

  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      userCode: ['', [Validators.required, Validators.minLength(3)]],
      userName: [''],
      compTypeId: ['', Validators.required],
      compDesc: ['', Validators.required],
      compMode: Number,
      compTxnId: ['',Validators.pattern(environment.regex.numberOnly)],
      attachment: ['']
    });

    this.total = 0;
    if (this.currentUser.userType !== 0) {
      this.f['userCode'].setValue(this.currentUser.userCode.toUpperCase());
      this.f['userCode'].disable();
      this.f['userName'].setValue(this.currentUser.userName);
    } else {
      this.f['userCode'].setValidators([Validators.required]);
    }
    this.f['userCode'].updateValueAndValidity();
    this.f['compTypeId'].setValue(0);
    this.getPartnerDetails();
  }

  getPartnerDetails() {    
      this.partnerListReqData.userCode = this.currentUser.userCode; 
      this.partnerListReqData.reqType = "";
      this.reportsService.searchPartnerSummaryReport(this.partnerListReqData).subscribe((result: any) => {
        if (result) {
          this.partnerData = result[0];
        }
      })
  }

  getComplainTranDetails() {
    this.submitted = true;
    if(this.formGroup.invalid){
      return false;
    }
    if(this.f['compTxnId'].value !== ''){
    if (this.currentUser.userType == 3) {
      this.tranListReq.userCode = this.currentUser.userCode.toUpperCase();
  }
    else{
      this.tranListReq.userCode = this.f['userCode'].value;
    }  
    this.tranListReq.tranId = this.f['compTxnId'].value;    
    this.reportsService.searchTransactionReport(this.tranListReq).subscribe((result: any) => {
      if (result) {   
        this.complainTxnData = result;
        this.submitted = false;
      }
    })
    }else{
      this.complainTxnData = [];
    }
  }

  showComplainTranDetails(event: any) {
    if ((this.currentUser.userType == 0) || (this.currentUser.userType == 3)) {
      if (this.f['compTypeId'].value == '1'){
        this.isShowOption = true;
      }
      else{
        this.isShowOption = false;
      }
    }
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
      this.isFileUploaded = "Y";
    } else {
      this.toastr.warning('Please upload valid file.');
    }
  }

  get f() {
    return this.formGroup.controls;
  }

  resetForm() {
    this.f['compTypeId'].setValue('-1');
    this.f['compTxnId'].setValue('');
    this.f['compDesc'].setValue('');
    this.f['attachment'].setValue('');
    this.complainTxnData.length =0;
    this.submitted = false;
    this.isShowOption = false;
  }


  newComplain() {
    this.submitted = true;
    if (this.formGroup.invalid || this.f['compTypeId'].value == '-1') {
      return false;
    }
    const payload = {
      "userCode": this.f['userCode'].value,
      "compTypeId": this.f['compTypeId'].value,
      "compDesc": this.f['compDesc'].value,
      "compMode": 1,
      "compTxnId": this.f['compTxnId'].value|| '0',
      "isDoc": this.isFileUploaded,
      "docName": this.fileName,
      "docPath": this.imageBase64
    }

    this.compliantsService.newComplain(payload).subscribe((response: any) => {
      if (response) {
        this.toastr.success('Complain updated successfully.');
        this.resetForm();
      }
    });

    
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }
}
