import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class CompliantsService {  
  constructor(private api: ApiService ) {  }

  searchComplainStatus(searchData: any) {
    return this.api.postWithHeader('Complain/ListComplainStatus', searchData);
  }

  searchComplain(searchData: any) {
    return this.api.postWithHeader('Complain/ListComplain', searchData);
  }

  newComplain(requestDetail:any){
    return this.api.postWithHeader('Complain/NewComplain',requestDetail);
  }

  updateComplain(requestDetail:any){
    return this.api.postWithHeader('Complain/UpdateComplain',requestDetail);
  }

  getComplainHistoryByComplainId(payload: any) {
    return this.api.postWithHeader('Complain/ListComplainDetail', payload);
  }

  getComplainStatusList(payload:any){
    return this.api.postWithHeader('Complain/ListComplainStatus', payload);
  }
}