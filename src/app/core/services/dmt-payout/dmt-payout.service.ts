import { Injectable } from '@angular/core';
import { ApiService } from '../api.service';

@Injectable({
  providedIn: 'root',
})
export class DmtPayoutService {
  constructor(private apiservice: ApiService) {}

  getDmtPayoutPaymentMethod(payload: any) {
    return this.apiservice.postWithHeader(
      'DmtPayout/getDmtwtaService',
      payload
    );
  }

  saveDmtPayoutPaymentMethod(payload: any) {
    return this.apiservice.postWithHeader(
      'DmtPayout/UpdateDmtwtaService',
      payload
    );
  }

  getDmtPayoutCommissions(payload: any) {
    return this.apiservice.get('DmtPayout/GetDmtPayoutCommision', payload);
  }
  saveDmtPayoutCommissions(payload: any) {
    return this.apiservice.postWithHeader(
      'DmtPayout/SaveUpdateDmtPayoutCommision',
      payload
    );
  }

  downloadCommisionFile() {
    return this.apiservice.getDownload(
      'DmtPayout/download-commission-template'
    );
  }

  uploadFile(payload: FormData) {
    return this.apiservice.uploadFileV2('DmtPayout/UploadFile', payload);
  }
}
