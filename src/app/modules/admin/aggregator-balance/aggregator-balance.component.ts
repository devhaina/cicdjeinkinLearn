import { Component } from '@angular/core';
import { CommonService } from 'src/app/core/services/common.service';

@Component({
  selector: 'app-aggregator-balance',
  templateUrl: './aggregator-balance.component.html',
  styleUrls: ['./aggregator-balance.component.css']
})
export class AggregatorBalanceComponent {

  aggregatorBalanceList:any=[];
  constructor(private common:CommonService){

  }

  ngOnInit(){
    this.getAggregatorBalance();
  }

  getAggregatorBalance() {
    return this.common.getAggregatorBalance().subscribe((result: any) => {
      const keyListFromObject: Array<keyof any> = Object.keys(result) as Array<keyof any>
      keyListFromObject.forEach((el) => {
        var vendor = result[el].split('|');
        this.aggregatorBalanceList.push({ 'Name': vendor[0], 'Value': vendor[1] });
      })
    })
  }
}
