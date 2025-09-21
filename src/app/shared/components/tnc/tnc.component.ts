import { Component } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-tnc',
  templateUrl: './tnc.component.html',
  styleUrls: ['./tnc.component.css']
})
export class TncComponent {
  constructor(
    private activeModalNGB: NgbActiveModal) {
  }

  close(a: any) {
    this.activeModalNGB.close(true);
  }
}
