import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
//import { saveAs } from 'file-saver';

@Component({
  selector: 'app-add-document',
  templateUrl: './add-document.component.html',
  styleUrls: ['./add-document.component.css']
})
export class AddDocumentComponent {
  file: any;
  fileName: any;
  imageBase64: any;
  formGroup: FormGroup;
  submitted: any;
  masterData = { id: 0, status: 'A', listfor: 0 };
  docType: any;
  partnerId: any;
  partnerCode: any;
  partnerName: any;
  userBy: any;
  rowData: any;
  columnDefs: any;
  components: any;
  currentUser: any;
  constructor(private commonService: CommonService,
    private toastr: ToastrService,
    private formbuilder: FormBuilder,
    private activeModalNGB: NgbActiveModal,
    private partnersrvc: PartnerService) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    
    this.formGroup = this.formbuilder.group({
      file: ['', [Validators.required]],
      doctype: ['', [Validators.required]]
    });
    this.getDocType();
    this.f['doctype'].setValue('0');
    this.getDocFile();

    this.columnDefs = [
      {
        headerName: "Action", field: "docPath", width: 40, cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'AddPartnerDocument'
        }
      },
      { headerName: "Document Type", field: "docTypeName" },
      { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Modified Date", field: "lastModifiedOn", valueFormatter: this.commonService.dateFormatter }
    ]
  }

  get f() {
    return this.formGroup.controls;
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

  close(a: any) {
    this.activeModalNGB.close(true);
  }

  getDocType() {
    this.masterData.listfor = 7;
    this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
      if (result) {
        this.docType = result;
      }
    })
  }

  getDocFile() {
    const payload = {
      "docId": 0,
      "partnerId": this.partnerId,
      "parentId": 0,
      "docName": "",
      "docTypeId": 0,
      "docPath": "",
      "status": 0,
      "userBy": this.userBy
    }
    this.partnersrvc.getDocFile(payload).subscribe((response: any) => {
      if (response) {
        this.rowData = response;
      }
    })
  }

  uploadFile() {
    this.submitted = true;
    if (this.formGroup.invalid || this.f['doctype'].value == '0') {
      return false;
    }
    var docType = this.rowData.filter((x: any) => x.docTypeId == this.f['doctype'].value);
    if (docType.length > 0) {
      this.toastr.warning('File already uploaded.');
      return false;
    }
    const payload = {
      "docId": 0,
      "partnerId": this.partnerId,
      "parentId": 0,
      "docName": this.fileName,
      "docTypeId": this.f['doctype'].value,
      "docPath": this.imageBase64,
      "status": 0,
      "userBy": this.userBy,
      "userCode": this.partnerCode
    }
    this.partnersrvc.uploadFile(payload).subscribe((response: any) => {
      if (response[0].responseCode == '00') {
        this.toastr.success(response[0].responseMessage);
        this.getDocFile();
      }
    })
  }


  openActionItems(data: any, action?: any) {
    if(action == 'D'){
      var FileSaver = require('file-saver');
      var fileName = data.rowData.docName;
      this.commonService.downloadFile(data.rowData.docPath).subscribe(response => {
        FileSaver.saveAs(response, fileName);
      })
    }else if(action == 'VD' || action == 'RD'){
      if(data.rowData.status == 'P'){
        const payload = {
          "docId": data.rowData.docId,
          "partnerId": data.rowData.partnerId,
          "status": action == 'VD' ? "A" : 'X',
          "userBy": this.currentUser.userCode.toUpperCase()
        }
        this.partnersrvc.changePartnerDocumentStatus(payload).subscribe((response: any) => {
          if (response?.responseCode == '00') {
            this.toastr.success(response?.responseMessage);
            this.getDocFile();
          }
        })
      }
    }
  }
}
