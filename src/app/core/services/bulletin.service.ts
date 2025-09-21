import { Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class BulletinService {

  constructor(private apiservice: ApiService) {

  }

  NewsList(payload: any) {
    return this.apiservice.postWithHeader('News/NewsList', payload);
  }

  NewsAddModify(payload: any) {
    return this.apiservice.postWithHeader('News/NewsAddModify', payload);
  }
}
