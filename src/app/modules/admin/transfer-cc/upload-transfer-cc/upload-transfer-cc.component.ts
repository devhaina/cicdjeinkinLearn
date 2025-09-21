import { Component, ElementRef, ViewChild } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { CommonService } from 'src/app/core/services/common.service';
import { TransferCcService } from 'src/app/core/services/transfer-cc/transfer-cc.service';

@Component({
  selector: 'app-upload-transfer-cc',
  templateUrl: './upload-transfer-cc.component.html',
  styleUrls: ['./upload-transfer-cc.component.css']
})
export class UploadTransferCcComponent {
  file: File | null = null;;
  fileName: any;
  imageBase64: any;
  @ViewChild('fileInput') fileInput!: ElementRef;

  constructor(private formBuilder: FormBuilder,
    private toastr: ToastrService,
    private commonService: CommonService,
    private transferCcService: TransferCcService) {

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

  upload() {
    if (this.file && this.commonService.isValidCsvFile(this.file.name)) {
      const formData = new FormData();
      formData.append("file", this.file);

      this.transferCcService.uploadFile(formData).subscribe((result: any) => {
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
}
