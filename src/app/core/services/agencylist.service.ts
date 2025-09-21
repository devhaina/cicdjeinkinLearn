import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class AgencyListService {
    constructor(private api: ApiService) { }
    getAgencyLists() {
        return this.api.postWithHeader('agencylist/getAgencyLists', {});
    }
}