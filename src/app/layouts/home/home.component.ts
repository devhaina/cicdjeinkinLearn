import { Component } from '@angular/core';
import { BulletinService } from 'src/app/core/services/bulletin.service';
import { CommonService } from 'src/app/core/services/common.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})
export class HomeComponent {
  rowData:any;
  currentUser: any;
  constructor(private bulletin: BulletinService,
    private common: CommonService){

  }

  ngOnInit(){
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.listNews();
  }

  listNews() {
    const payload = {
      "newsId": 0,
      "title": '',
      "expiryDate": this.common.dateFormatter(new Date()),
      "status": 'A',
      "userBy": ""
    }

      this.bulletin.NewsList(payload).subscribe(result => {
        if (result) {
          this.rowData = result;
        }
      })
  }
}
