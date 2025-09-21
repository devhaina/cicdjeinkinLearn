import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { PartnerService } from 'src/app/core/services/partner.service';

@Component({
  selector: 'app-service-block',
  templateUrl: './service-block.component.html',
  styleUrls: ['./service-block.component.css']
})
export class ServiceBlockComponent {
  formGroup!: FormGroup;
  userServiceResult: any;
  partnerCode: any;
  walletToAccount: string = "N";
  aepsService: string = "N";
  dmtService: string = "N";
  instantPayDmtService: string = "N";
  pgService: string = "N";
  razorpayPgService: string = "N";
  Matm: string = "N";
  CC: string = "N";
  branchXCreditCard: string="N";
  currentUser: any;
  submitted = false;
  razorpayPayout: any;
  unlimitPGService: string;
  mswipePGService: any;
  constructor(private formBuilder: FormBuilder,
    private partnerservice: PartnerService,
    private tostr: ToastrService,) {
  }

  get f() {
    return this.formGroup.controls;
  }

  ngOnInit() {
    this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
    this.formGroup = this.formBuilder.group({
      userCode: ['', [Validators.required, Validators.minLength(3)]]
    });
  }

  doWalletToAccount(event: any) {
    if (event.target.checked == true) {
      this.walletToAccount = "Y";
    }
    else {
      this.walletToAccount = "N";
    }
  }

  doWalletToAccount2(event: any) {
    if (event.target.checked == true) {
      this.razorpayPayout = "Y";
    }
    else {
      this.razorpayPayout = "N";
    }
  }

  doAepsService(event: any) {
    if (event.target.checked == true) {
      this.aepsService = "Y";
    }
    else {
      this.aepsService = "N";
    }
  }

  doDmtService(event: any) {
    if (event.target.checked == true) {
      this.dmtService = "Y";
    }
    else {
      this.dmtService = "N";
    }
  }

  doInstantPayDmtService(event: any) {
    if (event.target.checked == true) {
      this.instantPayDmtService = "Y";
    }
    else {
      this.instantPayDmtService = "N";
    }
  }

  doMatmService(event: any) {
    if (event.target.checked == true) {
      this.Matm = "Y";
    }
    else {
      this.Matm = "N";
    }
  }

  doCCService(event: any) {
    if (event.target.checked == true) {
      this.CC = "Y";
    }
    else {
      this.CC = "N";
    }
  }

  doPgService(event: any) {
    if (event.target.checked == true) {
      this.pgService = "Y";
    }
    else {
      this.pgService = "N";
    }
  }

  doRazorpayPgService(event: any) {
    if (event.target.checked == true) {
      this.razorpayPgService = "Y";
    }
    else {
      this.razorpayPgService = "N";
    }
  }

  doBranchXCreditCard(event: any) {
    if (event.target.checked == true) {
      this.branchXCreditCard = "Y";
    }
    else {
      this.branchXCreditCard = "N";
    }
  }

  doUnlimitPGService(event: any) {
    if (event.target.checked == true) {
      this.unlimitPGService = "Y";
    }
    else {
      this.unlimitPGService = "N";
    }
  }

  doMswipePGService(event: any) {
    if (event.target.checked == true) {
      this.mswipePGService = "Y";
    }
    else {
      this.mswipePGService = "N";
    }
  }

  getPartnerServiceBlockDetail() {
    if (this.partnerCode) {
      const BlockDetails = {
        "userCode": this.partnerCode.toUpperCase(),
        "walletToAccount": "",
        "aepsService": "",
        "dmtService": "",
        "instantpayDMT":"",
        "pgService": "",
        "razorpayPGService":"",
        "razorpayPayout":"",
        "branchXCreditCard":"",
        "unlimitPGService":"",
        "mswipePGService":"",
        "matm": "",
        "cc": "",
        "action": "L",
        "userBy": ""
      }
      this.partnerservice.searchPartnerServiceBlock(BlockDetails).subscribe((result: any) => {
        if (result.length > 0) {
          this.userServiceResult = result[0];
          this.walletToAccount = this.userServiceResult.walletToAccount;
          this.aepsService = this.userServiceResult.aepsService;
          this, this.dmtService = this.userServiceResult.dmtService;
          this.pgService = this.userServiceResult.pgService;
          this.Matm = this.userServiceResult.matm;
          this.CC = this.userServiceResult.cc;
          this.razorpayPgService=this.userServiceResult.razorpayPGService;
          this.instantPayDmtService=this.userServiceResult.instantpayDMT;
          this.razorpayPayout=this.userServiceResult.razorpayPayout;
          this.branchXCreditCard=this.userServiceResult.branchXCreditCard;
          this.unlimitPGService=this.userServiceResult.unlimitPGService;
          this.mswipePGService=this.userServiceResult.mswipePGService;
        } else {
          this.tostr.warning('Invalid Partner Code or Not Found.');
        }
      });
    } else {
      this.tostr.warning('Please enter Partner Code.');
    }
  }


  addUpdatePartnerServiceBlockDetail() {
    if (this.partnerCode) {
      const BlockDetails = {
        "userCode": this.partnerCode.toUpperCase(),
        "walletToAccount": this.walletToAccount,
        "aepsService": this.aepsService,
        "dmtService": this.dmtService,
        "instantpayDMT": this.instantPayDmtService,
        "pgService": this.pgService,
        "razorpayPgService":this.razorpayPgService,
        "razorpayPayout":this.razorpayPayout,
        "branchXCreditCard":this.branchXCreditCard,
        "unlimitPGService":this.unlimitPGService,
        "mswipePGService":this.mswipePGService,
        "matm": this.Matm,
        "cc": this.CC,
        "action": "A",
        "userBy": this.currentUser.userType === 0 ? "admin" : this.currentUser.userCode
      }
      this.partnerservice.addUpdatePartnerServiceBlock(BlockDetails).subscribe((result: any) => {
        if (result.length > 0) {
          this.userServiceResult = result[0];
          this.tostr.success('Succefully changed');
          this.getPartnerServiceBlockDetail();
        } else {
          this.tostr.warning('Invalid Partner Code or Not Found.');
        }
      });
    } else {
      this.tostr.warning('Please enter Partner Code.');
    }
  }
}