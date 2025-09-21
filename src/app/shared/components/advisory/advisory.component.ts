import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-advisory',
  templateUrl: './advisory.component.html',
  styleUrls: ['./advisory.component.css']
})
export class AdvisoryComponent {
  constructor(
    private activeModalNGB: NgbActiveModal) {
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }
}
