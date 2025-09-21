import { Component, ViewChild, ViewChildren, QueryList, Input } from '@angular/core';
import { PartnerService } from 'src/app/core/services/partner.service';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import * as moment from 'moment';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { OverlayModule } from '@angular/cdk/overlay';


interface PartnerTransactionSummaryModel {
    userCode: string;
    userName: string;
    mobile: string;
    userLevel: string;
    todayAmount: number;
    mtdAmount: number;
    ytdAmount: number;
  }

interface CommissionSummaryModel {
    userCode: string;
    userName: string;
    todayAmount: number;
    mtdAmount: number;
    ytdAmount: number;
  }

  interface ServiceTransactionSummaryModel {
    serviceName: string;
    todayAmount: number;
    mtdAmount: number;
    ytdAmount: number;
  }
  interface PGSummaryModel {
    pgName: string;
    todayAmount: number;
    mtdAmount: number;
    ytdAmount: number;
  }

@Component({
  selector: 'app-distributor-dashboard',
  templateUrl: './distributor-dashboard.component.html',
  styleUrls: ['./distributor-dashboard.component.css']
})



export class DistributorDashboardComponent {
      parentName: string;
      childrenName: string;
      userSearchResult: any;
      currentUser: any;
      fromDate: string;
      toDate: string;
      todayTransaction: number = 0;
      monthTransaction: number = 0;
      todayCommission: number = 0;
      monthCommission: number = 0;
      yearCommission: number = 0;
      todayWallet: number = 0;
      monthTopup: number = 0;
    
      totalAmount: number = 0;
      totalFee: number = 0;
      totalTransactions: number = 0;      
      transactionsByDate: { [key: string]: number } = {};

      groupedData: { [userLevel: string]: PartnerTransactionSummaryModel[] } = {};
      dataSources: { [key: string]: MatTableDataSource<PartnerTransactionSummaryModel> } = {};
    
      displayedColumns: string[] = ['userCode', 'userName', 'todayAmount', 'mtdAmount', 'ytdAmount'];
      displayedServiceColumns: string[] = ['serviceName', 'todayAmount', 'mtdAmount', 'ytdAmount'];
      displayedPGColumns: string[] = ['pgName', 'todayAmount', 'mtdAmount', 'ytdAmount'];
      partnerData: PartnerTransactionSummaryModel[] = [];
      serviceData: ServiceTransactionSummaryModel[] = [];
      commissionData: CommissionSummaryModel[] = [];
      pgData: PGSummaryModel[] = [];
    //   dataSource = new MatTableDataSource<PartnerTransactionSummaryModel>([]);
      serviceDataSource = new MatTableDataSource<ServiceTransactionSummaryModel>([]);
      pgDataSource = new MatTableDataSource<PGSummaryModel>([]);
      fullData: PartnerTransactionSummaryModel[] = [];
      showSearch: { userCode: boolean; userName: boolean } = {
        userCode: false,
        userName: false
      };
      showServiceSearch: { [key: string]: boolean } = {};
      showPGSearch: { [key: string]: boolean } = {};
      totalToday= 0;
      totalMTD = 0;
      totalYTD = 0;
      totalPGToday= 0;
      totalPGMTD = 0;
      totalPGYTD = 0;


      todayNonActive: { userCode: string; userName: string; mobile: string; todayAmount: number }[] = [];
      monthNonActive: { userCode: string; userName: string; mobile: string; mtdAmount: number }[] = [];
      yearNonActive: { userCode: string; userName: string; mobile: string; ytdAmount: number }[] = [];

      todayActive: { userCode: string; userName: string; mobile: string; todayAmount: number }[] = [];
      monthActive: { userCode: string; userName: string; mobile: string; mtdAmount: number }[] = [];

      @Input() autoLoad: boolean = true;
      @Input() overrideUserCode?: string;
      @Input() overrideUserType?: number;
      @Input() overrideToDate?: any;
      @Input() overrideFromDate?: any;
      @Input() overridePartnerId?: number;


      @ViewChildren(MatPaginator) paginators!: QueryList<MatPaginator>;
      @ViewChildren(MatSort) sorts!: QueryList<MatSort>;
      
      @ViewChild('sort1') sort1: MatSort;
      @ViewChild('paginator1') paginator1: MatPaginator;

      @ViewChild('sort2') sort2: MatSort;
      @ViewChild('paginator2') paginator2: MatPaginator;
      @ViewChild('sort3') sort3: MatSort;
      @ViewChild('paginator3') paginator3: MatPaginator;
    
      constructor(
        private partnersrvc: PartnerService,
        private reportService: ReportsService,
        private commonService: CommonService
      ) {}
    
      ngOnInit() {
        this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
        this.fromDate = moment().startOf('year').format('DD/MM/YYYY');
        this.toDate = moment().format('DD/MM/YYYY');
        // this.fromDate = "01/01/2025";
        // this.toDate = "25/04/2025";
        this.getUserProfileDetails();
        // this.loadDashboardTransactions();
        // this.loadDashboardCommissions();
        // this.loadDashboardWallet();
        // this.serviceDataSource.data = this.serviceData;
        this.calculateServiceTotals();
        if(this.autoLoad) {
            this.loadDistributorTransactionSummary();
        }
      }
      ngAfterViewInit() {
        // this.dataSource.paginator = this.paginator1;
        // this.dataSource.sort = this.sort1;
        setTimeout(() => {
            const keys = Object.keys(this.groupedData);
            keys.forEach((level, index) => {
              this.dataSources[level] = new MatTableDataSource(this.groupedData[level]);
              this.dataSources[level].paginator = this.paginators.get(index)!;
              this.dataSources[level].sort = this.sorts.get(index)!;
            });
          });
        this.serviceDataSource.paginator = this.paginator2;
        this.serviceDataSource.sort = this.sort2;
        this.pgDataSource.paginator = this.paginator3;
        this.pgDataSource.sort = this.sort3;
      }

      downloadCSV(data: any[], filename: string) {
  if (!data || data.length === 0) {
    alert('No data available to export.');
    return;
  }

  const csvRows = [];
  const headers = Object.keys(data[0]);
  csvRows.push(headers.join(','));

  for (const row of data) {
    const values = headers.map(header => {
      const val = row[header];
      return typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val;
    });
    csvRows.push(values.join(','));
  }

  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}


downloadPartnerSummaryCSV() {
  const allPartnerData = Object.values(this.groupedData).flat();
  this.downloadCSV(allPartnerData, 'Partner_Transaction_Summary');
}

downloadServiceSummaryCSV() {
  this.downloadCSV(this.serviceData, 'Service_Transaction_Summary');
}

downloadPGSummaryCSV() {
  this.downloadCSV(this.pgData, 'PG_Summary');
}

downloadCommissionSummaryCSV() {
  this.downloadCSV(this.commissionData, 'Commission_Summary');
}
downloadnonActiveTodayCSV() {
  this.downloadCSV(this.todayNonActive, 'List_of_Non_Active_Retailers_Today');
}
downloadnonActiveMonthCSV() {
  this.downloadCSV(this.monthNonActive, 'List_of_Non_Active_Retailers_Month');
}
downloadnonActiveYearCSV() {
  this.downloadCSV(this.yearNonActive, 'List_of_Non_Active_Retailers_Year');
}
downloadActiveTodayCSV() {
  this.downloadCSV(this.todayActive, 'List_of_Retailers_>1L_Today');
}
downloadActiveMonthCSV() {
  this.downloadCSV(this.monthActive, 'List_of_Retailers_>5L_Month');
}


    //   toggleSearch(column: 'userCode' | 'userName') {
    //     this.showSearch[column] = !this.showSearch[column];
    //   }
      getUserLevels(): string[] {
        return Object.keys(this.groupedData);
      }
    
    //   applyColumnFilter(event: Event, column: 'userCode' | 'userName') {
    //     const value = (event.target as HTMLInputElement).value.trim().toLowerCase();
    //     this.dataSource.filterPredicate = (data: any, filter: string) => {
    //       return data[column]?.toLowerCase?.().includes(filter);
    //     };
    //     this.dataSource.filter = value;
    //     if (this.dataSource.paginator) {
    //       this.dataSource.paginator.firstPage();
    //     }
    //   }
      
    

      calculateServiceTotals() {
        this.totalToday = this.serviceData.reduce((sum, item) => sum + Number(item.todayAmount || 0), 0);
        this.totalMTD = this.serviceData.reduce((sum, item) => sum + Number(item.mtdAmount || 0), 0);
        this.totalYTD = this.serviceData.reduce((sum, item) => sum + Number(item.ytdAmount || 0), 0);
      }
      calculatePGTotals() {
        this.totalPGToday = this.pgData.reduce((sum, item) => sum + Number(item.todayAmount || 0), 0);
        this.totalPGMTD = this.pgData.reduce((sum, item) => sum + Number(item.mtdAmount || 0), 0);
        this.totalPGYTD = this.pgData.reduce((sum, item) => sum + Number(item.ytdAmount || 0), 0);
      }
      
      
      
      toggleServiceSearch(column: string) {
        this.showServiceSearch[column] = !this.showServiceSearch[column];
      }
      togglePGSearch(column: string) {
        this.showPGSearch[column] = !this.showPGSearch[column];
      }
      
      applyServiceColumnFilter(event: Event, column: string) {
        const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
        this.serviceDataSource.filterPredicate = (data: any, filter: string) => {
          const val = data[column]?.toLowerCase?.() || data[column]?.toString?.().toLowerCase();
          return val?.includes(filter);
        };
        this.serviceDataSource.filter = filterValue;
        if (this.serviceDataSource.paginator) {
            this.serviceDataSource.paginator.firstPage();
        }
      }
      applyPGColumnFilter(event: Event, column: string) {
        const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
        this.pgDataSource.filterPredicate = (data: any, filter: string) => {
          const val = data[column]?.toLowerCase?.() || data[column]?.toString?.().toLowerCase();
          return val?.includes(filter);
        };
        this.pgDataSource.filter = filterValue;
        if (this.pgDataSource.paginator) {
            this.pgDataSource.paginator.firstPage();
        }
      }

    
    
      getUserProfileDetails() {
        if (this.currentUser.userType === 0) {
          this.partnersrvc
            .userList(
              this.currentUser.userId,
              this.currentUser.userCode,
              this.currentUser.userType,
              this.currentUser.parentId,
              this.currentUser.status
            )
            .subscribe((response: any) => {
              if (response) this.userSearchResult = response[0];
            });
        } else {
          this.partnersrvc
            .getPartnerDetail(this.currentUser.userCode)
            .subscribe((response: any) => {
              if (response) this.userSearchResult = response[0];
            });
        }
      }

      updateDashboardInputsAndLoad(userCode: string, userType: number, toDate: any, fromDate: any, parentId: number) {
        this.overrideUserCode = userCode;
        this.overrideUserType = userType;
        this.overrideToDate = toDate;
        this.overrideFromDate = fromDate;
        this.overridePartnerId = parentId;
        this.loadDistributorTransactionSummary();
    }


      loadDistributorTransactionSummary(){
        const userCode = this.overrideUserCode?.toUpperCase() || this.currentUser.userCode.toUpperCase();
        const userType = this.overrideUserType || this.currentUser.userType;
        const toDate = this.overrideToDate || this.toDate;
        const fromDate = this.overrideFromDate || this.fromDate;
        const partnerId = this.overridePartnerId || this.currentUser.userId;
        const requestPayload = {
            userCode: userCode,
            partnerId: partnerId,
            userType: userType,
            toDate: toDate,
            fromDate: fromDate
        }
        // const requestPayload = {
        //     userCode: 'MDP00004',
        //     partnerId: 25,
        //     userType: 1,
        //     toDate: this.toDate
        // }
        if(this.currentUser.userType == 1){
            this.parentName = 'Master Distributor';
            this.childrenName = 'Distributor';
        } else if (this.currentUser.userType == 2){
            this.parentName = 'Distributor';
            this.childrenName = 'Partner';
        }
        // console.log(requestPayload)
        this.reportService.searchDistributorTransactionSummary(requestPayload).subscribe((result: any) => {
            // console.log(result);
            // this.partnerData = result.partnerSummary || [];
            // this.dataSource = new MatTableDataSource(this.partnerData);
            // this.dataSource.data = this.partnerData;


            this.partnerData = result.partnerSummary || [];
            const retailers = this.partnerData.filter(p => p.userLevel === "Retailer");

            this.todayNonActive = retailers.filter(p=>p.todayAmount <= 0).map(p => ({userCode: p.userCode,userName: p.userName,mobile: p.mobile,todayAmount: p.todayAmount}));
            this.monthNonActive = retailers.filter(p=>p.mtdAmount <= 0).map(p => ({userCode: p.userCode,userName: p.userName,mobile: p.mobile,mtdAmount: p.mtdAmount}));
            this.yearNonActive = retailers.filter(p=>p.ytdAmount <= 0).map(p => ({userCode: p.userCode,userName: p.userName,mobile: p.mobile,ytdAmount: p.ytdAmount}));

            this.todayActive = retailers.filter(p=>p.todayAmount > 99999).map(p => ({userCode: p.userCode,userName: p.userName,mobile: p.mobile,todayAmount: p.todayAmount}));
            this.monthActive = retailers.filter(p=>p.mtdAmount > 499999).map(p => ({userCode: p.userCode,userName: p.userName,mobile: p.mobile,mtdAmount: p.mtdAmount}));
            

            this.groupedData = this.partnerData.reduce((acc, item) => {
            const level = item.userLevel || 'Unknown';
            if (!acc[level]) acc[level] = [];
            acc[level].push(item);
            return acc;
            }, {} as { [userLevel: string]: PartnerTransactionSummaryModel[] });
            
            this.dataSources = {};
            for (const level of Object.keys(this.groupedData)) {
                this.dataSources[level] = new MatTableDataSource(this.groupedData[level]);
            }
            setTimeout(() => {
                const levels = Object.keys(this.groupedData);
                const paginatorArray = this.paginators?.toArray();
                const sortArray = this.sorts?.toArray();
              
                levels.forEach((level, index) => {
                  if (paginatorArray?.[index]) {
                    this.dataSources[level].paginator = paginatorArray[index];
                  }
                  if (sortArray?.[index]) {
                    this.dataSources[level].sort = sortArray[index];
                  }
                });
              });


            this.serviceData = result.serviceSummary || [];
            // this.serviceDataSource = new MatTableDataSource(this.serviceData);
            this.serviceDataSource.data = this.serviceData;
            this.calculateServiceTotals();

            this.pgData = result.pgSummary || [];
            this.pgDataSource.data = this.pgData;
            this.calculatePGTotals();
            this.commissionData = result.commissionSummary || [];
            if (this.commissionData.length > 0) {
                this.todayCommission = this.commissionData[0].todayAmount;
                this.monthCommission = this.commissionData[0].mtdAmount;
                this.yearCommission = this.commissionData[0].ytdAmount;
            }
              
        })

      }
      
}
