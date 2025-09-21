import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { CompliantsService} from 'src/app/core/services/complaints.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { replyComplaintComponent } from '../reply-complaint/reply-complaint.component';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-view-complaint',
  templateUrl: './view-complaint.component.html',
  styleUrls: ['./view-complaint.component.css']
})
export class ViewComplaintComponent {
  formGroup!: FormGroup;
  currentUser: any;
  rowData: any;
  columnDefs: any;   
  submitted = false;
  dateInvalid: boolean = false;
  complainStatusData : any;
  statusReqData = { statusId: 0, listFor: ''};  
  total:number;
  components: { actionItemsAgGrid: any; };
  constructor(
    private formBuilder: FormBuilder, 
    private commonService: CommonService,
    private compliantsService: CompliantsService,
    private router: Router,
    private toastr: ToastrService,
    public activeModal: NgbModal) {
      this.components = {
        actionItemsAgGrid: ActionItemsAgGridComponent
      }
  }

  ngOnInit(){
    this.currentUser=JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      userCode:['',[Validators.required,Validators.minLength(3)]],
      complainNo : ['',Validators.pattern(environment.regex.numberOnly)],
      complainStatus:[''],
      complainType :[0],
      fromDate:['', Validators.required],
      toDate:['', Validators.required]
    })

    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['complainNo'].setValue('');
    this.f['complainStatus'].setValue('');
    if (this.currentUser.userType !== 0) {
      this.f['userCode'].setValue(this.currentUser.userCode.toUpperCase());
    }else {
      this.f['userCode'].setValidators([Validators.required]);
    }    
    this.f['userCode'].updateValueAndValidity(); 

    this.columnDefs = [   {
      headerName: "Action", field: "complainId",width: 60, cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
        onClick: this.openActionItems.bind(this), label: 'ViewComplain'
      }
    },
      { headerName: "Complain Id", field: "complainId", width: 160 },
      { headerName: "Partner Code", field: "userCode", width: 160 },
      { headerName: "Partner Name", field: "userName", width: 120 },
      { headerName: "Complain Type", field: "complainTypeDesc", width: 130 },
      { headerName: "Complain Desc", field: "compDesc", width: 160 },
      { headerName: "Complain Status", field: "complainStatus", width: 130 }, 
      { headerName: "Complain Date", field: "createdOn", width: 130, valueFormatter: this.commonService.dateFormatter }
    ];
    
    this.total = 0;
    this.getComplainStatus();
  }

  get f() {
    return this.formGroup.controls;
  }

  getComplainStatus() {
    this.compliantsService.searchComplainStatus(this.statusReqData).subscribe((result: any) => {
      if (result) {
        this.complainStatusData = result;
      }
    })
  }

  searchComplain(){
    this.submitted = true;

    if (this.formGroup.invalid && this.currentUser.userType !=0) {
      return false;
    }
    if (!this.commonService.fromDateShouldSmallToToDate(this.f['fromDate'].value, this.f['toDate'].value)) {
      this.toastr.warning('To Date cannot be less than From Date.');
      return false;
    } else {
      this.dateInvalid = false;
    }
    const list = {
      "complainId": this.f['complainNo'].value ||0,      
      "userCode": this.f['userCode'].value.toUpperCase(),      
      "statusId": this.f['complainStatus'].value,
      "fromDate": this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.commonService.getDateFormat(this.f['toDate'].value),
      "listFor":''
    }
    this.compliantsService.searchComplain(list).subscribe((result: any) => {
      if (result) {
        this.rowData = result;
        this.total = this.rowData.length;
        this.submitted = false;
      }
    })
  }
  openActionItems(data: any, action?: any) {
    var data = data.rowData;
    const modalRef = this.activeModal.open(replyComplaintComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
    const modalInstance: replyComplaintComponent = modalRef.componentInstance;
    modalInstance.complainDetails = data;
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }
  
}
