import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-not-authorize',
  templateUrl: './not-authorize.component.html',
  styleUrls: ['./not-authorize.component.scss']
})
export class NotAuthorizeComponent implements OnInit {

  constructor(
    private router: Router) { }

  ngOnInit() {
  }

  logOutUser() {
   // window.location.href = environment.Setting.logoutUrl.toString(); 
   this.router.navigate(['/auth/login']).then(()=>{window.location.reload()});
  }

}
