import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import { CompliantsService } from 'src/app/core/services/complaints.service';
import { ActivatedRoute } from '@angular/router';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';

@Component({
  selector: 'app-reply-complaint',
  templateUrl: './reply-complaint.component.html',
  styleUrls: ['./reply-complaint.component.css']
})
export class replyComplaintComponent {
  formGroup!: FormGroup;
  currentUser: any;
  complainDetails: any;
  complainHistoryList: any;
  columnDefs: any;
  defaultColDef: any;
  submitted = false;
  dateInvalid: boolean = false;
  total = 0;
  partnerListReqData = { partnerId: 0, userCode: "", userType: 0, parentId: 0, sParentId: 0, status: "", fromDate: "", toDate: "" };
  complainTxnData: any = [];
  tranListReq = { tranId: 0, userCode: "", serviceId: 0, status: "", fromDate: "", toDate: "" };
  file: File;
  fileName: any;
  imageBase64: any;
  isShowOption: boolean = false;
  isShowHistoryOption: Boolean = false;
  isFileUploaded: any = "N";
  complainId: string | null;
  txnid: any;
  complainStatusList: any;
  components: { actionItemsAgGrid: any; };
  constructor(
    private formBuilder: FormBuilder, private commonService: CommonService,
    private reportsService: ReportsService,
    private compliantsService: CompliantsService,
    private toastr: ToastrService,
    private route: ActivatedRoute,
    public activeModal: NgbActiveModal) {
      this.components = {
        actionItemsAgGrid: ActionItemsAgGridComponent
      }
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      compDesc: ['', Validators.required],
      status: [''],
      attachment: ['']
    });
    this.total = 0;
    this.txnid = this.complainDetails?.compTxnId;
    this.f['compDesc'].setValue(this.complainDetails.compDesc);
    this.getComplainHistoryByComplainId();
    this.getComplainStatusList();
    this.columnDefs = [{
      headerName: "Action", field: "complainId",width: 60, cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
        onClick: this.openActionItems.bind(this), label: 'ReplyComplain'
      }
    },
      { headerName: "Complain Id", field: "complainId", width: 160 },
      { headerName: "Response Description", field: "respDesc", width: 160 },
      { headerName: "Response Date", field: "respDate", width: 130, valueFormatter: this.commonService.dateFormatter },
      { headerName: "Response By", field: "createdBy", width: 160 }
    ];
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
    this.f['compDesc'].setValue('');
    this.f['attachment'].setValue('');
    this.complainTxnData.length = 0;
    this.submitted = false;
  }

  viewHistory() {

  }


  replyComplaint() {
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }
    const payload = {
      "complainId": this.complainDetails.complainId,
      "userBy": this.currentUser.userCode,
      "resDesc": this.f['compDesc'].value || this.complainDetails.compDesc,
      "status": this.f['status'].value,
      "isDoc": this.isFileUploaded,
      "docName": this.fileName,
      "docPath": this.imageBase64,
      "userCode":this.complainDetails.userCode
    }

    this.compliantsService.updateComplain(payload).subscribe((response: any) => {
      if (response) {
        this.toastr.success('Your Complain Register successfully.');
      this.getComplainHistoryByComplainId();
      }
    });
  }
  getComplainHistoryByComplainId() {
    const payload = {
      "complainId": this.complainDetails.complainId,
      "tranId": this.txnid,
      "userCode": '',
      "statusId": 0,
      "fromDate": '',
      "toDate": '',
      "listFor": 'D'
    }
    this.compliantsService.getComplainHistoryByComplainId(payload).subscribe((result: any) => {
      if (result) {
        this.complainHistoryList = result;
        this.complainTxnData = result[0];

      }
    })
  }

  getComplainStatusList(){
    const payload = {
      "statusId": 0,
      "listFor": ''
    }
    return this.compliantsService.getComplainStatusList(payload).subscribe((result:any)=>{
        this.complainStatusList = result;
        this.f['status'].setValue(this.complainDetails.statusId);
    })
  }

  openActionItems(data: any, action?: any) {
    //var data = data.rowData;
    if(action == 'D'){
      var FileSaver = require('file-saver');
      var fileName = data.rowData.complainDocPath.split('\\')[4];
      this.commonService.downloadFile(data.rowData.complainDocPath).subscribe(response => {
        FileSaver.saveAs(response, fileName);
      })
    }
  }
}
