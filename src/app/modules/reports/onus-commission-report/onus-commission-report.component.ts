import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-onus-commission-report',
  templateUrl: './onus-commission-report.component.html',
  styleUrls: ['./onus-commission-report.component.css']
})
export class OnusCommissionReportComponent {
  onusForm: FormGroup;
  submitted:any=false;
  constructor(private formbuilder: FormBuilder) {

  }
  ngOnInit(){
    this.onusForm = this.formbuilder.group({
      userCode: ['', [Validators.required, Validators.minLength(3)]],
    })
  }

  get f(){
    return this.onusForm.controls;
  }
  search(){

  }
}
