import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { BulletinService } from 'src/app/core/services/bulletin.service';
import { CommonService } from 'src/app/core/services/common.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';

@Component({
  selector: 'app-add-bulletin',
  templateUrl: './add-bulletin.component.html',
  styleUrls: ['./add-bulletin.component.css']
})
export class AddBulletinComponent {
  title: any = '';
  status:any = '';
  formGroupSave!: FormGroup;
  isShow: boolean = false;
  currentUser: any;
  rowData: any;
  columnDefs: any;
  defaultColDef: any;
  isEdit:boolean = false;
  components: { actionItemsAgGrid: typeof ActionItemsAgGridComponent; };
  newsId: any;
  submitted: boolean;

  constructor(private formBuilder: FormBuilder, private toastr: ToastrService, 
              private commonService: CommonService, private bulletin: BulletinService) {
                this.components = {
                  actionItemsAgGrid: ActionItemsAgGridComponent
                }
               }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');

    this.columnDefs = [
      {
      headerName: "Action", field: "newsId", width: 60, cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
        onClick: this.openActionItems.bind(this), label: 'AddBulletin'
      }
    },
      { headerName: "Title", field: "title" },
      { headerName: "ExpiryDate", field: "expiryDate", valueFormatter: (params:any)=>{
        return this.commonService.dateFormatter(params,'D');
      }  },
      { headerName: "Status", field: "statusName" },
      { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Created By", field: "createdBy" },
      { headerName: "Modified Date", field: "lastModifiedOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Modified By", field: "lastModifiedBy" }
    ];

    this.listNews();

    this.formGroupSave = this.formBuilder.group({
      title: ['',[Validators.required]],
      expiryDate: ['',[Validators.required]],
      status: ['',[Validators.required]]
    });

    this.fs['expiryDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.fs['status'].setValue('A');
  }

  get fs() {
    return this.formGroupSave.controls;
  }

  showDetailsForm() {
    this.isShow = !this.isShow;
    this.formGroupSave.reset();
    this.fs['expiryDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.fs['status'].setValue('A');
    this.isEdit = false;
    this.newsId = null;
    this.submitted = false;
  }

  listNews() {
    const payload = {
      "newsId": 0,
      "title": this.title,
      "expiryDate": "",
      "status": this.status,
      "userBy": ""
    }

      this.bulletin.NewsList(payload).subscribe(result => {
        if (result) {
          this.rowData = result;
        }
      })
  }

  saveNews(){
    this.submitted = true;
    if (this.formGroupSave.invalid) {
      return false;
    }
    const payload = {
      "newsId": this.isEdit == true ? this.newsId : 0,
      "title": this.fs['title'].value,
      "expiryDate": this.commonService.getDateFormat(this.fs['expiryDate'].value),
      "status": this.fs['status'].value,
      "userBy": this.currentUser.userCode
    }

    this.bulletin.NewsAddModify(payload).subscribe((response: any) => {
      if (response[0]?.responseCode == '00') {
        this.toastr.success(response[0].responseMessage);
        this.showDetailsForm();
        this.listNews();

      }
    })
  }
  openActionItems(data: any, action?: any) {
    this.showDetailsForm();
    this.isEdit = true;
    this.newsId = data.rowData.newsId;
    this.fs['title'].setValue(data.rowData.title);
    this.fs['expiryDate'].setValue(this.commonService.getDateForCalender(data.rowData.expiryDate));
    this.fs['status'].setValue(data.rowData.status);
  }
}