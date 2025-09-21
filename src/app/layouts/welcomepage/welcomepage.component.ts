import { Component } from '@angular/core';

@Component({
  selector: 'app-welcomepage',
  templateUrl: './welcomepage.component.html',
  styleUrls: ['./welcomepage.component.css']
})
export class WelcomepageComponent {
  isMenu = true;
  isMenuActive(menu: any) {
    this.isMenu = menu;
  }
  ngOnInit(){
  }
}
