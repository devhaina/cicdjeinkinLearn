import { Injectable } from '@angular/core';
import { ApiService } from '../api.service';

@Injectable({
  providedIn: 'root'
})
export class PgCommissionSetupService {

  constructor(private apiservice: ApiService) {
  }

  getPGBankList() {
    return this.apiservice.get('PGCommission/GetPGBankList');
  }

  getPGServiceList() {
    return this.apiservice.get('PGCommission/GetPGServiceList');
  }

  getPGLabCommissionList(payload: any) {
    return this.apiservice.get('PGCommission/GetPGLabCommissionList', payload);
  }

  setupPGCommission(payload: any) {
    return this.apiservice.postWithHeader('PGCommission/SetupPGCommission', payload);
  }

  getPGLabCommissionForChart(payload: any) {
    return this.apiservice.get('PGCommission/GetPGLabCommissionForChart', payload);
  }

  uploadCommission(payload: FormData) {
    return this.apiservice.uploadFileV2('PGCommission/UploadPGCommissionFile', payload);
  }

  exportPGCommissionFile(payload: any) {
    return this.apiservice.postGetFile('PGCommission/ExportPGCommissionFile', payload, 'blob');
  }

  getPGCardTypeList(){
    return this.apiservice.get('PGCommission/GetPGCardTypeList');
  }
}
