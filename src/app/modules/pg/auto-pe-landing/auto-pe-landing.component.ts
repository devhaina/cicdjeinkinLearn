import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AutoPePgService } from 'src/app/core/services/auto-pe/auto-pe-pg.service';

@Component({
  selector: 'app-auto-pe-landing',
  templateUrl: './auto-pe-landing.component.html',
  styleUrls: ['./auto-pe-landing.component.css']
})
export class AutoPeLandingComponent {

  initiateId: any;
  constructor(
    private autoPePgService: AutoPePgService,
    private route: ActivatedRoute
  ) { }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.initiateId = params['redirect'];
      if (this.initiateId) {
        this.getPgInitiateInfo();
      } else {
        const data = localStorage.getItem('pg-redirect-info');
        if (data) {
          const redirectinfo = JSON.parse(data);
          localStorage.removeItem('pg-redirect-info');
          window.location.href = redirectinfo.redirectUri;
        }else{
          alert('Invalid link!')
          window.history.back();
        }
      }
    });
  }

  getPgInitiateInfo() {
    this.autoPePgService.getPgInitiateInfo(this.initiateId).subscribe((response: any) => {
      if (response) {
        if (response.isExpired === false) {
          localStorage.setItem('pg-redirect-info', JSON.stringify(response));
          window.location.href = response.paymentLink;
        } else {
          alert('Payment link has been expired!')
          window.location.href = response.redirectUri;
        }
      } else {
        alert('Smothing went wrong, try again later!');
        window.history.back();
      }
    })
  }
}
