import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbActiveModal, NgbDatepickerConfig, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { ToastrService } from 'ngx-toastr';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { AdharvalidatorService } from 'src/app/core/services/adharvalidator.service';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { ActionItemsAgGridComponent } from 'src/app/shared/components/action-items-ag-grid/action-items-ag-grid.component';
import { environment } from 'src/environments/environment';
import { AddDocumentComponent } from '../add-document/add-document.component';
import { EkycVerificationComponent } from '../ekyc-verification/ekyc-verification.component';

@Component({
  selector: 'app-add-partner',
  templateUrl: './add-partner.component.html',
  styleUrls: ['./add-partner.component.css']
})
export class AddPartnerComponent {
  formGroup!: FormGroup;
  searchFormGroup: FormGroup;
  currentUser: any;
  submitted: any;
  savesubmitted: any;
  isSDP: any = false;
  isDP: any = false;
  isPOS: any = false;
  isDMT: any = false;
  validAadhar: any;
  ageInvalid: boolean;
  shopState: any;
  States: any;
  Districts: any;
  resiDistricts: any;
  parentId: any;
  partnerUserType: any;
  masterData = { id: 0, status: 'A', listfor: 0 };
  superDistributerList: any;
  distributerList: any;
  isChecked: boolean = false;
  isAddPartnerForm: boolean = false;
  mdParentId: number;
  rowData: any;
  columnDefs: ({ headerName: string; field: string; width: number; cellRenderer: string; cellRendererParams: { onClick: any; label: string; }; tooltipField?: undefined; valueFormatter?: undefined; } | { headerName: string; field: string; width?: undefined; cellRenderer?: undefined; cellRendererParams?: undefined; tooltipField?: undefined; valueFormatter?: undefined; } | { headerName: string; field: string; tooltipField: string; width?: undefined; cellRenderer?: undefined; cellRendererParams?: undefined; valueFormatter?: undefined; } | { headerName: string; field: string; valueFormatter: (params: any, format?: any) => string; width?: undefined; cellRenderer?: undefined; cellRendererParams?: undefined; tooltipField?: undefined; })[];
  components: { actionItemsAgGrid: typeof ActionItemsAgGridComponent; };
  isEdit: boolean = false;
  superDistiibuter: any = '';
  distributer: any = '';
  partnerId: any = 0;
  ASMList: any;
  modalReference: NgbModalRef;
  userTypeList = [1,2,3];
  constructor(private formBuilder: FormBuilder,
    private commonService: CommonService,
    private toastr: ToastrService,
    private adharsrvc: AdharvalidatorService,
    private partnersrvc: PartnerService,
    public activeModal: NgbModal,
    // public ngbactiveModal: NgbActiveModal,
  ) {
    this.components = {
      actionItemsAgGrid: ActionItemsAgGridComponent
    }
  }


  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');

    this.searchFormGroup = this.formBuilder.group({
      usertype: ['', [Validators.required]],
      partnerCode: [''],
      toDate: ['', [Validators.required]],
      fromDate: ['', [Validators.required]],
      status: ['', [Validators.required]]
    });

    this.formGroup = this.formBuilder.group({
      usertype: ['', [Validators.required]],
      superdistirbuter: [''],
      distirbuter: [''],
      partnername: ['', [Validators.required, Validators.pattern(environment.regex.textOnly)]],
      dob: ['', [Validators.required]],
      gender: ['', [Validators.required]],
      fathername: ['', [Validators.required, Validators.pattern(environment.regex.textOnly)]],
      maritalstatus: ['', [Validators.required]],
      mobile: ['', [Validators.required, Validators.pattern(environment.regex.phone), Validators.maxLength(10)]],
      email: ['', [Validators.required, Validators.pattern(environment.regex.email)]],
      pan: ['', [Validators.required, Validators.pattern(environment.regex.pan), Validators.maxLength(10)]],
      aadhar: ['', [Validators.required, Validators.maxLength(12)]],
      gstno: [''],
      shopname: ['', [Validators.required]],
      shopaddr1: ['', [Validators.required]],
      shopaddr2: ['', [Validators.required]],
      shopcity: ['', [Validators.required]],
      shopstate: ['', [Validators.required]],
      asmid: ['', [Validators.required]],
      shopdist: ['', [Validators.required]],
      shoppincode: ['', [Validators.required]],
      homeaddr1: ['', [Validators.required]],
      homeaddr2: ['', [Validators.required]],
      homecity: ['', [Validators.required]],
      homestate: ['', [Validators.required]],
      homedist: ['', [Validators.required]],
      homepincode: ['', [Validators.required]],
    });
    this.getState();
    this.getASMList();
    this.f['usertype'].setValue('3');
    this.f['status'].setValue('Z');
    this.f['fromDate'].setValue(this.commonService.getDateForCalender(new Date()));
    this.f['toDate'].setValue(this.commonService.getDateForCalender(new Date()));

    this.fs['maritalstatus'].setValue('S');
    this.fs['shopstate'].setValue('0');
    this.fs['asmid'].setValue('0');
    this.fs['shopdist'].setValue('0');
    this.fs['homestate'].setValue('0');
    this.fs['homedist'].setValue('0');
    this.fs['usertype'].setValue('0');
    this.fs['superdistirbuter'].setValue('');
    this.fs['distirbuter'].setValue('');
    this.fs['gender'].setValue('M');
    if (this.currentUser.userType == '2') {
      this.parentId = this.currentUser.userId;
      this.fs['usertype'].setValue('3');
      this.fs['usertype'].updateValueAndValidity();
    }
    this.columnDefs = [
      {
        headerName: "Action", field: "userCode", width: 60, cellRenderer: 'actionItemsAgGrid', cellRendererParams: {
          onClick: this.openActionItems.bind(this), label: 'AddPartner'
        }
      },
      { headerName: "Partner Code", field: "userCode" },
      { headerName: "Partner Name", field: "userName", tooltipField: "userName", },
      { headerName: "Parent Code", field: "pUserCode" },
      { headerName: "Parent Name", field: "pUserName", tooltipField: "pUserName", },
      { headerName: "Email", field: "email", tooltipField: "email" },
      { headerName: "Mobile", field: "mobile" },
      { headerName: "District", field: "compDistName" },
      { headerName: "State", field: "compStateName" },
      { headerName: "ASM", field: "asmName", tooltipField: "asmName" },
      { headerName: "AvailBal", field: "availBal" },
      { headerName: "Category", field: "commTypeName" },
      { headerName: "Status", field: "statusName" },
      { headerName: "Created Date", field: "createdOn", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Created By", field: "createdBy" },
      { headerName: "Approved Date", field: "approvedDate", valueFormatter: this.commonService.dateFormatter },
      { headerName: "Approved By", field: "approvedBy" }
    ];
  }

  get f() {
    return this.searchFormGroup.controls;
  }

  get fs() {
    return this.formGroup.controls;
  }

  changeUserType(event: any) {
    debugger
    const val = event?.target?.value ? event.target.value : event;
    if (this.currentUser.userType === 0) {
      this.parentId = 0;
      this.mdParentId = 0;
    }
    else if (this.currentUser.userType === 1) {
      if (val === 2) {
        this.parentId = this.currentUser.userId;
        this.mdParentId = 0;
      } if (val === 3) {
        this.parentId = 0;
        this.mdParentId = this.currentUser.userId;
      }
    } else if (this.currentUser.userType === 2) {
      this.parentId = this.currentUser.userId;
      this.mdParentId = 0;
    }
  }

  search() {
    this.submitted = true;
    if (this.searchFormGroup.invalid || this.f['usertype'].value == '0') {
      return false;
    }
    const payload = {
      "partnerId": 0,
      "userCode": (this.f['partnerCode'].value).toUpperCase(),
      "parentId": this.currentUser.userType == 0 ? 0 : this.parentId,
      "fromDate": this.f['partnerCode'].value !== '' ? '' : this.commonService.getDateFormat(this.f['fromDate'].value),
      "toDate": this.f['partnerCode'].value !== '' ? '' : this.commonService.getDateFormat(this.f['toDate'].value),
      "status": this.f['status'].value,
      "autoId": 0,
      "mdParentId": this.mdParentId,
      "userType": this.f['usertype'].value,
      "reqType": "D"
    }
    this.partnersrvc.searchPartnerDetail(payload).subscribe(response => {
      if (response) {
        this.rowData = response;
      }
    })
  }

  showDetailForm() {
    this.isAddPartnerForm = !this.isAddPartnerForm;
    this.isEdit = false;
    this.superDistiibuter = '';
    this.distributer = ''
    this.isSDP = false;
    this.isDP = false;
      this.isDMT = false;
    this.formGroup.reset();
    this.fs['usertype'].enable();
    this.fs['shopstate'].setValue('0');
    this.fs['asmid'].setValue('0');
    this.fs['shopdist'].setValue('0');
    this.fs['homestate'].setValue('0');
    this.fs['homedist'].setValue('0');
    if (this.currentUser.userType == '2') {
      this.parentId = this.currentUser.userId;
      this.fs['usertype'].setValue('3');
      this.fs['usertype'].updateValueAndValidity();
    }else{
      this.fs['usertype'].setValue('0');
    }
    this.fs['superdistirbuter'].setValue('');
    this.fs['distirbuter'].setValue('');
    this.fs['gender'].setValue('M');
    this.fs['maritalstatus'].setValue('S');
    this.Districts = null;
    this.resiDistricts = null;
  }

  selectUserType(event: any) {
    debugger
    this.partnerUserType = event?.target?.value ? event?.target?.value : event;
    if (this.partnerUserType == 1) {
      this.isSDP = false;
      this.isDP = false;
      this.parentId = 0;
    } else if (this.partnerUserType == 2) {
      this.isSDP = true;
      this.isDP = false;
      if (this.currentUser.userType === 0) {
        this.listUser(0, 1, '');
        // this.parentId = 0;
      }
      else if (this.currentUser.userType === 1) {
        this.superDistributerList = [{ 'userCode': this.currentUser.userCode, 'userName': this.currentUser.userName, 'userId': this.currentUser.userId }];
        this.fs['superdistirbuter'].setValue(this.currentUser.userId);
        this.fs['superdistirbuter'].disable();
        this.parentId = this.currentUser.userId;
      }
      this.fs['superdistirbuter'].addValidators([Validators.required]);
      this.fs['distirbuter'].removeValidators([Validators.required]);
    } else if (this.partnerUserType == 3 || this.partnerUserType == 7) {
      this.isSDP = false;
      this.isDP = false;
      this.isDMT = false;
      if (this.currentUser.userType === 0) {
        this.isSDP = true;
        this.isDP = true;
        this.isDMT = true;
        this.listUser(0, 1, '');
        // this.parentId = 0;
      }
      else if (this.currentUser.userType === 1) {
        this.isSDP = true;
        this.isDP = true;
        this.superDistributerList = [{ 'userCode': this.currentUser.userCode, 'userName': this.currentUser.userName, 'userId': this.currentUser.userId }];
        this.fs['superdistirbuter'].setValue(this.currentUser.userId);
        this.fs['superdistirbuter'].disable();
        this.getDistributerList(this.currentUser.userId);
        this.parentId = this.currentUser.userId;
      }
      this.fs['superdistirbuter'].addValidators([Validators.required]);
      this.fs['distirbuter'].addValidators([Validators.required]);
    } else {
      this.isSDP = false;
      this.isDP = false;
      this.fs['superdistirbuter'].removeValidators([Validators.required]);
      this.fs['distirbuter'].removeValidators([Validators.required]);
    }
    this.fs['superdistirbuter'].updateValueAndValidity();
    this.fs['distirbuter'].updateValueAndValidity();
  }

  async listUser(parentId: any, userType: any, usercode: any) {
    const payload = {
      "userId": 0,
      "userCode": usercode.trim().toUpperCase(),
      "userType": userType,
      "parentId": parentId,
      "status": "A"
    }

    this.partnersrvc.getUserList(payload).subscribe((response: any) => {
      if (response && userType === 1) {
        this.superDistributerList = response;
        if (this.isEdit) {
          var parentId = this.superDistiibuter;
          var sdp = this.superDistributerList.filter((x: any) => x.userId === parentId);
          if (sdp.length > 0)
            this.superDistiibuter = sdp[0].userName;
          this.getDistributerList(parentId)
        }
      }
      if (response && userType === 2) {
        this.distributerList = response;
        if (this.isEdit) {
          var dp = this.distributerList.filter((x: any) => x.userId === this.distributer);
          if (dp.length > 0)
            this.distributer = dp[0].userName;
        }
      }
    })
  }

  getDistributerList(event: any) {
    var userId = event?.target?.value ? event.target.value : event;
    this.parentId = userId;
    if (userId != '') {
      var sdp = this.superDistributerList.filter((x: any) => x.userId == userId);
      if (sdp.length > 0) {
        this.listUser(sdp[0].userId, 2, '');
      }
    }
  }

  verifyAdhar(event: any) {
    var result = this.adharsrvc.verify(event.target);
    this.validAadhar = result;
  }

  calculateAge(date: any) {
    const [day, month, year] = date.split('/');
    const dateObj = new Date(+year, +month - 1, +day);
    var age = this.commonService.calculateAge(dateObj);
    if (age < 18) {
      this.ageInvalid = false;
      return false;
    } else {
      this.ageInvalid = true;
      return true;
    }
  }

  async setresidenceAddr(event: any) {
    if (event.target.checked) {
      this.isChecked = true;
      this.fs['homeaddr1'].setValue(this.fs['shopaddr1'].value);
      this.fs['homeaddr2'].setValue(this.fs['shopaddr2'].value);
      this.fs['homecity'].setValue(this.fs['shopcity'].value);
      this.fs['homestate'].setValue(this.fs['shopstate'].value);
      this.masterData.listfor = 2;
      this.masterData.id = this.fs['shopstate'].value;
      const homedistrict$ = this.commonService.getMasterData(this.masterData);
      this.resiDistricts = await firstValueFrom(homedistrict$);
      if (this.resiDistricts?.length > 0) {
        this.fs['homedist'].setValue(this.fs['shopdist'].value);
      }
      this.fs['homepincode'].setValue(this.fs['shoppincode'].value);
    } else {
      this.isChecked = false;
      this.fs['homeaddr1'].setValue('');
      this.fs['homeaddr2'].setValue('');
      this.fs['homecity'].setValue('');
      this.fs['homestate'].setValue('0');
      this.fs['homedist'].setValue('0');
      this.fs['homepincode'].setValue('');
      this.resiDistricts = null;
    }
  }

  getState() {
    this.masterData.listfor = 1;
    this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
      if (result) {
        this.States = result;
      }
    })
  }

  getDistrict(event: any) {
    const state = event?.target?.value ? event.target.value : event;
    if (state != 0) {
      this.masterData.listfor = 2;
      this.masterData.id = state;
      this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
        if (result) {
          this.Districts = result;
        }
      })
    } else {
      this.Districts = [];
    }
  }

  getresiDistrict(event: any) {
    const state = event?.target?.value ? event.target.value : event;
    if (state != 0) {
      this.masterData.listfor = 2;
      this.masterData.id = state;
      this.commonService.getMasterData(this.masterData).subscribe((result: any) => {
        if (result) {
          this.resiDistricts = result;
        }
      })
    } else {
      this.Districts = [];
    }
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  getParentForRetailer(event: any) {
    this.parentId = event.target.value;
  }



  addPartner() {
    this.savesubmitted = true;
    if (this.formGroup.invalid || this.fs['usertype'].value == '0' || this.fs['asmid'].value == '0' ||
      this.fs['shopstate'].value == '0' || this.fs['shopdist'].value == '0' ||
      this.fs['homestate'].value == '0' || this.fs['homedist'].value == '0'
    ) {
      return false;
    }
    if (this.fs['gstno'].value !== '' && this.fs['gstno'].value !== null) {
      this.validateGST(this.fs['gstno'].value);
    }
    // if (!this.calculateAge(this.commonService.getDateFormat(this.fs['dob'].value))) {
    //   this.toastr.warning('Minimum age should 18 yrs.');
    //   return false;
    // }

    if (this.fs['usertype'].value == '1') {
      this.parentId = 0;
    }
    else if (this.fs['usertype'].value == '2') {
      this.parentId = this.fs['superdistirbuter'].value;
    }
    else if (this.fs['usertype'].value == '3') {
      if(this.currentUser.userType == '2'){
        this.parentId = this.currentUser.userId;
      }else{
        this.parentId = this.fs['distirbuter'].value;
      } 
    } else if (this.fs['usertype'].value == '7') {
      if(this.currentUser.userType == '2'){
        this.parentId = this.currentUser.userId;
      }else{
        this.parentId = this.fs['distirbuter'].value;
      } 
    }

    const payload = {
      "parentId": this.isEdit == true ? 0 : this.parentId,
      "status": this.isEdit == true ? '' : 'draft',
      "userBy": this.currentUser.userCode,
      "fatherName": this.fs['fathername'].value,
      "dateofBirth": this.commonService.getDateFormat(this.fs['dob'].value),
      "gender": this.fs['gender'].value,
      "maritalStatus": this.fs['maritalstatus'].value,
      "gstNumber": this.fs['gstno'].value,
      "commTypeId": 0,
      "compName": this.fs['shopname'].value,
      "compAddr1": this.fs['shopaddr1'].value,
      "compAddr2": this.fs['shopaddr2'].value,
      "compCity": this.fs['shopcity'].value,
      "compDistId": this.fs['shopdist'].value,
      "compPinCode": this.fs['shoppincode'].value,
      "resiAddr1": this.fs['homeaddr1'].value,
      "resiAddr2": this.fs['homeaddr2'].value,
      "resiCity": this.fs['homecity'].value,
      "resiDistId": this.fs['homedist'].value,
      "resiPinCode": this.fs['homepincode'].value,
      "latitude": '',
      "longitude": '',
      "userName": this.fs['partnername'].value,
      "userType": this.fs['usertype'].value,
      "email": this.fs['email'].value,
      "mobile": this.fs['mobile'].value,
      "isAppEnabled": true,
      "panCard": this.fs['pan'].value,
      "aadharNo": this.fs['aadhar'].value,
      "asmid": this.fs['asmid'].value
    }
    
    if (this.isEdit) {
      Object.assign(payload, { partnerId: this.partnerId });
      this.partnersrvc.updatePartner(payload).subscribe((result: any) => {
        if (result) {
          this.toastr.success('Partner Updated Successfully.');
          this.savesubmitted = false;
          this.showDetailForm();
          this.search();
        }
      })
    } else {
      this.partnersrvc.addPartner(payload).subscribe((result: any) => {
        if (result) {
          this.toastr.success('Partner Added Successfully.');
          this.savesubmitted = false;
          this.showDetailForm();
          this.search();
        }
      })
    }
  }

  async openActionItems(data: any, action?: any) {
    if (action == 'uploadDoc') {
      const modalRef = this.activeModal.open(AddDocumentComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
      const modalInstance: AddDocumentComponent = modalRef.componentInstance;
      modalInstance.partnerId = data.rowData.partnerId;
      modalInstance.partnerName = data.rowData.userName;
      modalInstance.partnerCode = data.rowData.userCode;
      modalInstance.userBy = this.currentUser.userId;
    }
    if (action == 'eKYC') {
      this.modalReference = this.activeModal.open(EkycVerificationComponent, { backdrop: 'static', size: 'lg', keyboard: false, centered: true });
      const modalInstance: EkycVerificationComponent = this.modalReference.componentInstance;
      modalInstance.partnerDetails = data.rowData;
      modalInstance.activeModalNGB = this.modalReference;
      modalInstance.isNotBackendUser = this.userTypeList.includes(data.rowData.userType);
    }
    else if (action == 'edit') {
      if (((this.currentUser.userType == 1 || this.currentUser.userType == 2) &&
        (data.rowData.status == 'Z' || data.rowData.status == 'X')) || this.currentUser.userType == 0) {
        this.showDetailForm();
        this.isEdit = true;
        this.partnerId = data.rowData.partnerId;
        this.fs['usertype'].setValue(data.rowData.userType);
        this.fs['usertype'].disable();
        this.selectUserType(data.rowData.userType);
        if (data.rowData.userType == 3)
          this.superDistiibuter = data.rowData.pParentId;
        this.distributer = data.rowData.pUserId;
        if (data.rowData.userType == 2) {
          this.superDistiibuter = data.rowData.pUserId;
        }
        this.fs['superdistirbuter'].setValue(data.rowData.pParentId);
        this.fs['distirbuter'].setValue(data.rowData.pUserId);
        this.fs['partnername'].setValue(data.rowData.userName);
        this.fs['dob'].setValue(this.commonService.getDateForCalender(data.rowData.dateOfBirth));
        this.fs['gender'].setValue(data.rowData.gender);
        this.fs['fathername'].setValue(data.rowData.fatherName);
        this.fs['maritalstatus'].setValue(data.rowData.maritalStatus);
        this.fs['mobile'].setValue(data.rowData.mobile);
        this.fs['email'].setValue(data.rowData.email);
        this.fs['pan'].setValue(data.rowData.panCard);
        this.fs['aadhar'].setValue(data.rowData.aadharNo);
        this.fs['gstno'].setValue(data.rowData.gstNumber);
        this.fs['shopname'].setValue(data.rowData.compName);
        this.fs['shopaddr1'].setValue(data.rowData.compAddr1);
        this.fs['shopaddr2'].setValue(data.rowData.compAddr2);
        this.fs['shopcity'].setValue(data.rowData.compCity);
        this.fs['shopstate'].setValue(data.rowData.compStateId);
        this.fs['asmid'].setValue(data.rowData.asmId);
        if(data.rowData.status == 'A' || data.rowData.status == 'P'){
            this.fs['aadhar'].disable();
            this.fs['pan'].disable();
        }
        this.masterData.listfor = 2;
        this.masterData.id = data.rowData.compStateId;
        const compdistrict$ = this.commonService.getMasterData(this.masterData);
        this.Districts = await firstValueFrom(compdistrict$);
        if (this.Districts?.length > 0)
          this.fs['shopdist'].setValue(data.rowData.compDistrictId);
        this.fs['shoppincode'].setValue(data.rowData.compPinCode);
        this.fs['homeaddr1'].setValue(data.rowData.resiAddr1);
        this.fs['homeaddr2'].setValue(data.rowData.resiAddr2);
        this.fs['homecity'].setValue(data.rowData.resiCity);
        this.fs['homestate'].setValue(data.rowData.resiStateId);
        this.masterData.listfor = 2;
        this.masterData.id = data.rowData.resiStateId;
        const homedistrict$ = this.commonService.getMasterData(this.masterData);
        this.resiDistricts = await firstValueFrom(homedistrict$);
        if (this.resiDistricts?.length > 0)
          this.fs['homedist'].setValue(data.rowData.resiDistid);
        this.fs['homepincode'].setValue(data.rowData.resiPincode);
      } else {
        this.toastr.warning('Partner is already approved or in pending state.');
      }
    }
  }

  validateGST(event: any) {
    var gstno = event.target.value;
    if (gstno !== '' && gstno.match(environment.regex.gstno) && gstno.includes(this.fs['pan'].value)) {
      return true;
    } else {
      this.toastr.warning('GST No. is invalid.');
      return false;
    }
  }

  getASMList() {
    const payload = {
      "userId": 0,
      "userCode": '',
      "userType": 4,
      "parentId": 0,
      "status": "A"
    }
    this.partnersrvc.getUserList(payload).subscribe((response: any) => {
      if (response) {
        this.ASMList = response
      }
    })
  }

  verifyPAN() {

  }
}
