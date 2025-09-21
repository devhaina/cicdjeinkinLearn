import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-easebuzz-pg-response',
  templateUrl: './easebuzz-pg-response.component.html',
  styleUrls: ['./easebuzz-pg-response.component.css']
})
export class EasebuzzPgResponseComponent {
  constructor(
    private route: ActivatedRoute){
    this.route.paramMap.subscribe(params => {
    })
  }
}
