import { Component, EventEmitter, Output } from '@angular/core';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { AuthenticationService } from 'src/app/core/services/authentication.service';
import { ChangePwdComponent } from 'src/app/modules/auth/change-pwd/change-pwd.component';
import { MyAgreementComponent } from 'src/app/modules/channels/my-agreement/my-agreement.component';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css']
})
export class MenuComponent {
  isMenuActive = true;
  currentUser: any;
  token: any;
  parentMenu: any;
  childMenu: any;
  Menu: any;
  isProfileCaret: boolean = false;
  userType: any;
  screenWidth = screen.width;
  userTypeList = [1,2,3,7];
  @Output()
  MenuActive: EventEmitter<any> = new EventEmitter();
  walletBalance: any;
  showBharatConnect: any;
  constructor(private auth: AuthenticationService,
    public activeModal: NgbModal) {

  }
  menuToggle() {
    this.isMenuActive = !this.isMenuActive;
    this.MenuActive.emit(this.isMenuActive);
  }
  clickmenu(menuName:any){
    if(this.screenWidth < 767) {
      this.isMenuActive = false;
      this.MenuActive.emit(this.isMenuActive);
    }
    if(menuName == 'My Agreement'){
      this.activeModal.open(MyAgreementComponent, { backdrop: 'static', size: 'xl', keyboard: false, centered: true });
    }
  }
  ngOnInit() {
    if(this.screenWidth < 767) {
      this.isMenuActive = false;
      this.MenuActive.emit(this.isMenuActive);
    }
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.userType = this.currentUser.userType;
    this.token = sessionStorage.getItem('AccessToken');
    this.walletBalance = this.currentUser.availBal;
   
    if (this.currentUser) {
      this.Menu = this.currentUser.menuOptions;
      this.parentMenu = this.Menu.filter((m: { parentMenuId: number; }) => (m.parentMenuId == 0));
      this.showBharatConnect=this.Menu.filter((x:any)=>x.menuId==412)[0];
    }
    if(this.userTypeList.includes(this.userType)){
      this.getWalletBalance();
    }
  }

  isProfileOpen() {
     
    this.isProfileCaret = !this.isProfileCaret;
  }

  getChildList(menuId: any) {
    return this.Menu.filter((m: { parentMenuId: number; }) => m.parentMenuId == menuId);
  }

  getWalletBalance() {
    const data = {
      'partnerId': this.currentUser.userId
    }
    this.auth.getWalletBalance(data).subscribe((result: any) => {
       
      if (result){
        this.walletBalance = result.availBal;
      }
    })
  }

  changePassword(){
    const data = {
      "userId":this.currentUser.userId,
      "srcType": "CHANGEDPWD",
      "userCode": this.currentUser.userCode.trim().toUpperCase(),
      "sessionId": this.currentUser.sessionId,
      "sessionKey": this.currentUser.sessionKey,
      "currentPwd": "",
      "newPwd": "",
      "newConfirmPwd": ""
    }
    const modalRef = this.activeModal.open(ChangePwdComponent, { backdrop: 'static', size: 'md', keyboard: false, centered: true });
            const modalInstance: ChangePwdComponent = modalRef.componentInstance;
            modalInstance.Data = data;
            modalInstance.isForgot = false;
  }

  logout() {
    this.auth.logout();
  }
}
