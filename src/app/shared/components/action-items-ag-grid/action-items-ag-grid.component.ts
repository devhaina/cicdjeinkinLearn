import { Component } from '@angular/core';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'app-action-items-ag-grid',
  templateUrl: './action-items-ag-grid.component.html',
  styleUrls: ['./action-items-ag-grid.component.css']
})
export class ActionItemsAgGridComponent implements ICellRendererAngularComp {
  params:any;
  label: string;
  agInit(params: ICellRendererParams<any, any, any>): void {
    this.params = params;
    this.label = this.params.label || null;
  }
  refresh(params: ICellRendererParams<any, any, any>): boolean {
    return true;
  }
  onClick($event:any,action?:any) {
     
    if (this.params.onClick instanceof Function) {
      // put anything into params u want pass into parents component
      const params = {
        event: $event,
        rowData: this.params.node.data
        // ...something
      }    
      this.params.onClick(params,action);
    }
  }

  download(params:any){

  }
}
