import { Component } from '@angular/core';
import { NgbActiveModal, NgbDatepickerConfig, NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { BnNgIdleService } from 'bn-ng-idle';
import { MessageService } from './core/services/message.service';
import { environment } from 'src/environments/environment';
import { AuthenticationService } from './core/services/authentication.service';

@Component({
	selector: 'app-root',
	templateUrl: './app.component.html',
	styleUrls: ['./app.component.css']
})
export class AppComponent {

	title = environment.title;
	timeoutTimer = environment.Setting.TimeoutTimer;
	NoActionTimeout = environment.Setting.NoActionTimeout;
	currentUser: any;
	constructor(private bnIdle: BnNgIdleService,
		private msg: MessageService,
		private auth:AuthenticationService,
		private config: NgbDatepickerConfig) {
			const current = new Date();
			this.config.maxDate = {
			  year: current.getFullYear(), month:
				current.getMonth() + 1, day: current.getDate()
			};
			this.config.minDate = {
			  year: 1950, month: 1, day: 1
			};
			this.config.outsideDays = 'hidden';
	}

	ngOnInit(): void {
		this.bnIdle.startWatching(this.timeoutTimer).subscribe((isTimedOut: boolean) => {
			if (isTimedOut && sessionStorage.getItem('currentUser') != null) {
				this.bnIdle.stopTimer()
				this.msg.showMessage('Warning', {
					body: 'Application is in idle mode from 20 mins, do you want to continue?',
					callback: this.CallBackMethod,
					caller: this,
					isConfirmation: true,
					btnText: 'Yes',
					cancelBtnText: 'No',
					cancelBtn: true,
					IsCancel: true
				});
				setTimeout(() => {
					this.ClosePopup();
				  }, this.NoActionTimeout);
			}
		});
	}
	CallBackMethod(modelRef: NgbModalRef, Caller: AppComponent) {
		Caller.bnIdle.resetTimer(Caller.timeoutTimer);
	}

	ClosePopup() {
		this.msg.close();
		this.bnIdle.stopTimer()
		this.auth.clearSession();
	  }
}