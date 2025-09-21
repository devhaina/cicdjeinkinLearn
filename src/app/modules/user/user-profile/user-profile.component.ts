import { Component } from '@angular/core';
import { CommonService } from 'src/app/core/services/common.service';
import { PartnerService } from 'src/app/core/services/partner.service';

@Component({
  selector: 'app-user-profile',
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.css']
})
export class UserProfileComponent {
  userSearchResult:any;
  currentUser: any;
  
  constructor(private partnersrvc : PartnerService,
    private commonsrvc : CommonService){

  }

  ngOnInit(){
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.getUserProfileDetails();
  }

  getUserProfileDetails(){
      if(this.currentUser.userType === 0){
        this.partnersrvc.userList(this.currentUser.userId,this.currentUser.userCode,
          this.currentUser.userType,this.currentUser.parentId,this.currentUser.status).subscribe((response:any)=>{
            if(response)
            this.userSearchResult = response[0];
          })

      }else{
        this.partnersrvc.getPartnerDetail(this.currentUser.userCode).subscribe((response:any)=>{
          if(response)
            this.userSearchResult = response[0];
        })
      }
  }

  mobileFormate(mobile:any){
    return this.commonsrvc.mobileFormate(mobile);
  }
}
