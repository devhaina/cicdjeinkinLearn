import { Component, OnInit, Input, PipeTransform, Pipe } from '@angular/core';
import { NgbModal, NgbModalRef } from '@ng-bootstrap/ng-bootstrap';
import { BnNgIdleService } from 'bn-ng-idle';
import { Subscription, timer } from 'rxjs';
import { AuthenticationService } from 'src/app/core/services/authentication.service';

@Component({
  selector: 'app-message',
  templateUrl: './message.component.html',
  styleUrls: ['./message.component.scss']
})
export class MessageComponent implements OnInit {

  IsDefaultView: boolean | undefined;
  MessagePopup!: NgbModalRef;
  MessageHeader = 'Confirmation';
  Message: string | undefined;
  CallBackMethod: any;
  IsConfirmation: boolean | undefined;
  Caller: any;
  ButtonText: string;
  isCancelabel : boolean = false;
  IsDelete: boolean | undefined;
  ConfirmationText: string | undefined;
  CancelButtonText: string | undefined;
  AutoFocusOnConfirm: boolean | undefined;
  IsVersion: boolean = false;
  IsCancel: boolean = false;
  countDown: Subscription | undefined;
  counter = 20;
  tick = 1000;
  constructor(private auth:AuthenticationService,private bnIdle: BnNgIdleService) {
    this.ButtonText = 'Ok';
  }
  ngOnInit() {
    this.countDown = timer(0, this.tick).subscribe(() => { 
      if(this.counter <= 0){
      }
      else{
      --this.counter
      }
    });
  }
  ngOnDestroy(){
    this.countDown=undefined;
  }
  Continue() {
    if (this.CallBackMethod) {
      this.CallBackMethod(this.MessagePopup, this.Caller);
      this.MessagePopup.close(true);
    } else {
      this.MessagePopup.close(true);
    }
  }

  CloseErrorMsg() {
    this.MessagePopup.close(false);
    this.bnIdle.stopTimer()
    this.auth.clearSession();
  }

  // Function execute when user click on X button for close the popup.
  // And pass null value for not execute IF and ELSE statement.
  CloseFromTop() {
    this.MessagePopup.close(null);
  }
  setIsDefaultView() {
    this.IsDefaultView = !this.IsDefaultView;
  }

}
