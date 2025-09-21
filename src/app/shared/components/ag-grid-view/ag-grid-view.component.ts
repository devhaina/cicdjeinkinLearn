import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ColDef, GridApi, GridReadyEvent } from 'ag-grid-community';


@Component({
    selector: 'app-ag-grid-view',
    templateUrl: './ag-grid-view.component.html',
    styleUrls: ['./ag-grid-view.component.css']
})
export class AgGridViewComponent {
    @Input() rowData: any;
    @Input() columnDefs: any;
    @Input() components:any;
    @Input() defaultColDef: any;
    @Input() addNew=false; 
    @Input() IsExport=true; 
    @Input() pagination=true; 
    @Input() maxWidth=200; 
    @Input() addNewLabel='Create New Beneficiary'
    @Input() pagesize=100; 
    @Output() openCreateNewModel = new EventEmitter<any>();
    gridOptions:any;
    public themeClass: string = "ag-theme-quartz-dark";
    private gridApi!: GridApi;

    constructor(
        private toastr: ToastrService) { }
    ngOnInit() {

        this.defaultColDef = {
            flex:1,
            sortable: true,
            filter: true,
            minWidth: 120,
            maxWidth: this.maxWidth,
            resizable: true
        }

        this.gridOptions = {
            domLayout: 'autoHeight',
            enableCellTextSelection:true,
            ensureDomOrder:true,
            tooltipInteraction:true
        }
    }

    onBtnExport() {
        this.gridApi.exportDataAsCsv();
    }

    onGridReady(params: GridReadyEvent) {
        this.gridApi = params.api;
      }

      createNew(){
        this.openCreateNewModel.emit();
      }
}
