import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';
import { PgCommissionSetupService } from 'src/app/core/services/pg-commission-setup/pg-commission-setup.service';

@Component({
  selector: 'app-pg-commission-setup',
  templateUrl: './pg-commission-setup.component.html',
  styleUrls: ['./pg-commission-setup.component.css']
})
export class PgCommissionSetupComponent {

  formGroup!: FormGroup;
  currentUser: any;
  commissionList: any;
  submitted: any;
  bankList: any;
  pgServiceList: any;
  pgformGroup!: FormGroup;
  pgsubmitted: any;
  file: File| null = null;;
  fileName: any;
  imageBase64: any;
  exportFormGroup!: FormGroup;
  @ViewChild('fileInput') fileInput!: ElementRef;

  constructor(private formBuilder: FormBuilder,
    private toastr: ToastrService,
    private commonService: CommonService,
    private commissionsrvc: PgCommissionSetupService,
    private partnersrvc: PartnerService) {

  }

  ngOnInit() {
    this.getPGBankList();
    this.getPGServiceList();
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.createForm();
  }

  createForm() {
    this.formGroup = this.formBuilder.group({
      userCode: ['', [Validators.required]],
      serviceId: ['', [Validators.required]],
      pGBankId: ['', [Validators.required]],
    });

    this.exportFormGroup = this.formBuilder.group({
      userCode: [''],
      serviceId: [''],
      pGBankId: ['']
    });

    this.pgformGroup = this.formBuilder.group({
      items: this.formBuilder.array([]) // FormArray for the list
    });
  }

  // Getter for easy access to the FormArray
  get items(): FormArray {
    return this.pgformGroup.get('items') as FormArray;
  }

  // Method to add an item to the FormArray
  addItem(item: any) {
    const itemGroup = this.formBuilder.group({
      partnerId: [item.partnerId, Validators.required],
      distributorId: [item.distributorId, Validators.required],
      superDistributorId: [item.superDistributorId, Validators.required],
      cardTypeId: [item.cardTypeId, Validators.required],
      serviceId: [item.serviceId, Validators.required],
      pgBankId: [item.pgBankId, Validators.required],
      cardType: [item.cardType, Validators.required],
      commissionId: [item.commissionId, Validators.required],
      marginType: [item.marginType, Validators.required],
      charge: [item.charge, Validators.required],
      retailerMargin: [item.retailerMargin, Validators.required],
      distributorMargin: [item.distributorMargin, Validators.required],
      superDistributorMargin: [item.superDistributorMargin, Validators.required]
    });
    this.items.push(itemGroup);
  }

  get f() {
    return this.formGroup.controls;
  }

  get f2() {
    return this.exportFormGroup.controls;
  }

  get pgf() {
    return this.pgformGroup.controls;
  }

  // Check if a control has a specific error
  hasError(controlName: string, error: string, index: number): any {
    const control = this.items.at(index).get(controlName);
    return control?.hasError(error) && this.pgsubmitted;
  }

  getPGBankList() {
    this.commissionsrvc.getPGBankList().subscribe((result: any) => {
      if (result.status) {
        this.bankList = result.data;
      } else {
        this.toastr.error(result.message)
      }
    });
  }

  getPGServiceList() {
    this.commissionsrvc.getPGServiceList().subscribe((result: any) => {
      if (result.status) {
        this.pgServiceList = result.data;
      } else {
        this.toastr.error(result.message)
      }
    });
  }

  search() {
    this.items.clear();
    this.submitted = true;
    if (this.formGroup.invalid) {
      return false;
    }

    const payload = {
      "userCode": this.f['userCode'].value.toUpperCase(),
      "serviceId": this.f['serviceId'].value,
      "pGBankId": this.f['pGBankId'].value,
    }
    this.commissionsrvc.getPGLabCommissionList(payload).subscribe((result: any) => {
      if (result.status) {
        this.commissionList = result.data;

        this.commissionList.forEach((item: any, index: number) => {
          this.addItem(item);
        });

      } else {
        this.toastr.error(result.message)
      }
    });
  }

  numberOnly(event: any): boolean {
    return this.commonService.numberOnly(event);
  }

  numberAndDecimalOnly(event: any): boolean {
    return this.commonService.numberAndDecimalOnly(event);
  }

  saveCommission(){
    console.log(this.items)
    this.pgsubmitted = true;
    if (this.pgformGroup.invalid) {
      return false;
    }

    this.commissionsrvc.setupPGCommission(this.items.value).subscribe((result: any) => {
      if (result) {
        this.commissionList=null;
        this.pgsubmitted = false;
        this.items.clear();
        this.toastr.success('Data saved successfully')
      } else {
        this.toastr.error('Somthing went wrong!')
      }
    });
  }

  handleFileInput(files: any) {
    this.file = files.target.files[0];
    if (this.file && this.commonService.isValidCsvFile(this.file.name)) {
      this.fileName = this.file.name;
      var myReader: FileReader = new FileReader();
      myReader.onloadend = (e) => {
        this.imageBase64 = (myReader.result)?.toString().split(',')[1];
      }
      myReader.readAsDataURL(this.file);
    } else {
      this.toastr.warning('Please upload valid file.');
    }
  }

  upload(){
    if (this.file && this.commonService.isValidCsvFile(this.file.name)) {
      const formData = new FormData();
      formData.append("file", this.file);

      this.commissionsrvc.uploadCommission(formData).subscribe((result: any) => {
        if (result) {
          this.toastr.success('Uploaded successfully');
          this.fileInput.nativeElement.value = "";
          this.file = null;
        } else {
          this.toastr.error('Somthing went wrong!')
        }
      });

    } else {
      this.toastr.warning('Please upload valid file.');
    }
  }

  export() {

    if (!this.exportFormGroup.value.userCode 
      && !this.exportFormGroup.value.serviceId 
      && !this.exportFormGroup.value.pGBankId

    ) {
      this.toastr.warning('Please select fliter to export.');
      return false;
    }

    let fileName = 'pg-commission-';
    if (this.exportFormGroup.value.userCode) {
      fileName += this.exportFormGroup.value.userCode;
    }
    if (this.exportFormGroup.value.serviceId) {
      const service = this.pgServiceList.find((x: any) => x.serviceId == this.exportFormGroup.value.serviceId);
      fileName += '-' + service.serviceName;
    }
    if (this.exportFormGroup.value.pGBankId) {
      const bank= this.bankList.find((x: any) => x.bankId == this.exportFormGroup.value.pGBankId);
      fileName += '-' + bank.ifscCode;
    }

    const payload = {
      "userCode": this.exportFormGroup.value.userCode,
      "serviceId": this.exportFormGroup.value.serviceId,
      "pGBankId": this.exportFormGroup.value.pGBankId,
    }

    this.commissionsrvc.exportPGCommissionFile(payload).subscribe((blob: any) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName + `-${new Date().getTime()}.csv`;  // Set file name here
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }
}
