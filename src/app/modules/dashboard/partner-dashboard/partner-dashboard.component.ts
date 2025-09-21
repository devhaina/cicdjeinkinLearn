import { Component, Input, ViewChild } from '@angular/core';
import { PartnerService } from 'src/app/core/services/partner.service';
import { CommonService } from 'src/app/core/services/common.service';
import { ReportsService } from 'src/app/core/services/reports.service';
import * as moment from 'moment';
import {
  ChartConfiguration,
  ChartData,
  ChartOptions,
  ChartType,
} from 'chart.js';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';

interface ServiceTransaction {
  serviceName: string;
  today: number;
  month: number;
  year: number;
}

interface PGSummaryModel {
    pgName: string;
    todayAmount: number;
    mtdAmount: number;
    ytdAmount: number;
  }

@Component({
  selector: 'app-partner-dashboard',
  templateUrl: './partner-dashboard.component.html',
  styleUrls: ['./partner-dashboard.component.css'],
})
export class PartnerDashboardComponent {
  userSearchResult: any;
  currentUser: any;
  fromDate: string;
  toDate: string;
  todayTransaction: number = 0;
  monthTransaction: number = 0;
  yearTransaction: number = 0;
  todayCommission: number = 0;
  monthCommission: number = 0;
  yearCommission: number = 0;
  todayTopup: number = 0;
  monthTopup: number = 0;
  yearTopup: number = 0;

  totalAmount: number = 0;
  totalFee: number = 0;
  totalTransactions: number = 0;

  serviceBreakdown: {
    [serviceName: string]: {
      today: number;
      month: number;
      year: number;
    };
  };
  totalToday = 0;
  totalMonth = 0;
  totalYear = 0;
  serviceDataSource: ServiceTransaction[] = [];
  serviceDisplayedColumns: string[] = ['serviceName', 'today', 'month', 'year'];
  displayedPGColumns: string[] = ['pgName', 'todayAmount', 'mtdAmount', 'ytdAmount'];
  pgData: PGSummaryModel[] = [];
  chartLabels: string[] = [];
  chartData: number[] = [];
  pgDataSource = new MatTableDataSource<PGSummaryModel>([]);
  totalPGToday= 0;
  totalPGMTD = 0;
  totalPGYTD = 0;
  
  

  pieChartLabels: string[] = [];
  pieChartData: ChartConfiguration<'pie'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: [
          '#FF6384', // Bright Pink
          '#36A2EB', // Bright Blue
          '#FFCE56', // Bright Yellow
          '#4BC0C0', // Aqua
          '#9966FF', // Purple
          '#FF9F40', // Orange
          '#00C49F', // Teal
          '#F67019', // Deep Orange
          '#C9CBCF', // Soft Gray
          '#76B041', // Lime Green
        ],
      },
    ],
  };
  pieChartType: ChartType = 'pie';
  pieChartOptions: ChartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        callbacks: {
          label: function (context) {
            const label = context.label || '';
            const value = context.raw || 0;
            return `${label}: ₹${value}`;
          },
        },
      },
      title: {
        display: true,
        text: 'Service-Wise Transactions',
      },
    },
  };

  transactionsByDate: { [key: string]: number } = {};
  showPGSearch: { [key: string]: boolean } = {};

  @Input() autoLoad: boolean = true;
  @Input() overrideUserCode?: string;
  @Input() overrideUserType?: number;
  @Input() overrideToDate?: any;
  @Input() overrideFromDate?: any;
  @Input() overridePartnerId?: number;

  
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
    if (this.autoLoad) {
      this.loadDashboardTransactions();
      this.loadDashboardCommissions();
      this.loadDashboardWallet();
      this.loadPGTopup();
    }

    // console.log( this.currentUser);
    // console.log(this.fromDate, this.toDate);
  }

  ngAfterViewInit(){
    this.pgDataSource.paginator = this.paginator3;
    this.pgDataSource.sort = this.sort3;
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

  togglePGSearch(column: string) {
        this.showPGSearch[column] = !this.showPGSearch[column];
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

      calculatePGTotals() {
        this.totalPGToday = this.pgData.reduce((sum, item) => sum + Number(item.todayAmount || 0), 0);
        this.totalPGMTD = this.pgData.reduce((sum, item) => sum + Number(item.mtdAmount || 0), 0);
        this.totalPGYTD = this.pgData.reduce((sum, item) => sum + Number(item.ytdAmount || 0), 0);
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


downloadPGSummaryCSV() {
  this.downloadCSV(this.pgData, 'PG_Summary');
}

downloadServiceSummaryCSV() {
  this.downloadCSV(this.serviceDataSource, 'Service_Transaction_Summary');
}

  updateDashboardInputsAndLoad(
    userCode: string,
    userType: number,
    toDate: any,
    fromDate: any,
    parentId: number
  ) {
    this.overrideUserCode = userCode;
    this.overrideUserType = userType;
    this.overrideToDate = toDate;
    this.overrideFromDate = fromDate;
    this.overridePartnerId = parentId;
    this.loadDashboardTransactions();
    this.loadDashboardCommissions();
    this.loadDashboardWallet();
    this.loadPGTopup();
  }

  loadDashboardTransactions() {
    const today = moment();
    const startOfYear = moment().startOf('year');
    const startOfMonth = moment().startOf('month');
    const userCode =
      this.overrideUserCode?.toUpperCase() ||
      this.currentUser.userCode.toUpperCase();
    const userType = this.overrideUserType || this.currentUser.userType;
    const toDate = this.overrideToDate || this.toDate;
    const fromDate = this.overrideFromDate || this.fromDate;
    const partnerId = this.overridePartnerId || this.currentUser.userId;
    const requestPayload = {
      tranId: 0,
      userCode: userCode,
      serviceId: 0,
      agencyId: 0,
      status: '',
      fromDate: fromDate,
      toDate: toDate,
    };
    // console.log(requestPayload);

    this.reportService
      .searchTransactionReport(requestPayload)
      .subscribe((result: any) => {
        if (!result) return;
        //   console.log("RESULT",result);
        this.totalAmount = 0;
        this.totalFee = 0;
        this.transactionsByDate = {};
        this.serviceBreakdown = {};
        this.todayTransaction = 0;
        this.monthTransaction = 0;
        this.totalToday = 0;
        this.totalMonth = 0;
        this.totalYear = 0;
        this.serviceDataSource = [];
        //   const fromDate = moment(this.fromDate, 'DD/MM/YYYY');
        //   const toDate = moment(this.toDate, 'DD/MM/YYYY');
        //   const today = toDate;

        result.forEach((e: any) => {
          if (e.status !== 'S') return;
          this.totalAmount += e.tranAmount;
          this.totalFee += e.tranFee;
          const service = e.serviceName || 'Unknown';
          // this.serviceBreakdown[service] = (this.serviceBreakdown[service] || 0) + e.tranAmount;

          if (!this.serviceBreakdown[service]) {
            this.serviceBreakdown[service] = {
              today: 0,
              month: 0,
              year: 0,
            };
          }

          // console.log(this.serviceBreakdown)

          // this.pieChartData.labels = Object.keys(this.serviceBreakdown);
          // this.pieChartData.datasets[0].data = Object.values(this.serviceBreakdown);

          const tranDateStr = e.tranDate.split(' ')[0];
          const tranDate = moment(tranDateStr, 'MM/DD/YYYY');
          if (
            tranDate.isSameOrAfter(startOfYear) &&
            tranDate.isSameOrBefore(today)
          ) {
            this.yearTransaction += e.tranAmount;
            this.serviceBreakdown[service].year += e.tranAmount;
          }
          if (
            tranDate.isSameOrAfter(startOfMonth) &&
            tranDate.isSameOrBefore(today)
          ) {
            this.monthTransaction += e.tranAmount;
            this.serviceBreakdown[service].month += e.tranAmount;
          }
          if (tranDate.isSame(today)) {
            this.todayTransaction += e.tranAmount;
            this.serviceBreakdown[service].today += e.tranAmount;
          }
        });

        for (const [serviceName, value] of Object.entries(
          this.serviceBreakdown
        )) {
          const row = {
            serviceName,
            today: value.today,
            month: value.month,
            year: value.year,
          };

          this.serviceDataSource.push(row);
          this.totalToday += value.today;
          this.totalMonth += value.month;
          this.totalYear += value.year;
        }

        this.totalTransactions = result.filter(
          (e: any) => e.status === 'S'
        ).length;

        //   console.log(this.serviceBreakdown)
        //   this.pieChartData = {
        //     labels: Object.keys(this.serviceBreakdown),
        //     datasets: [
        //       {
        //         data: Object.values(this.serviceBreakdown),
        //         backgroundColor: [
        //             '#FF5733', // Red-Orange
        //             '#33FF57', // Green
        //             '#F1C40F', // Yellow
        //             '#8E44AD', // Purple
        //             '#1ABC9C', // Turquoise
        //             '#E67E22', // Orange
        //             '#2ECC71', // Light Green
        //             '#9B59B6', // Lavender
        //             '#34495E', // Dark Blue-Grey
        //             '#F39C12', // Golden Yellow
        //         ]

        //       }
        //     ]
        //   };

        this.pieChartData = {
          labels: Object.keys(this.serviceBreakdown),
          datasets: [
            {
              data: Object.values(this.serviceBreakdown).map(
                (service) => service.year
              ),
              backgroundColor: [
                '#FF5733',
                '#33FF57',
                '#F1C40F',
                '#8E44AD',
                '#1ABC9C',
                '#E67E22',
                '#2ECC71',
                '#9B59B6',
                '#34495E',
                '#F39C12',
              ],
            },
          ],
        };
      });
  }

  loadDashboardCommissions() {
    const today = moment();
    const startOfYear = moment().startOf('year');
    const startOfMonth = moment().startOf('month');
    const userCode =
      this.overrideUserCode?.toUpperCase() ||
      this.currentUser.userCode.toUpperCase();
    const userType = this.overrideUserType || this.currentUser.userType;
    const toDate = this.overrideToDate || this.toDate;
    const fromDate = this.overrideFromDate || this.fromDate;
    const partnerId = this.overridePartnerId || this.currentUser.userId;
    const requestPayload = {
      tranId: 0,
      userCode: userCode,
      serviceId: 0,
      agencyId: 0,
      status: '',
      fromDate: fromDate,
      toDate: toDate,
    };

    this.reportService
      .searchPartnerCommissionDetails(requestPayload)
      .subscribe((result: any) => {
        if (!result) return;
        const fromDate = moment(this.fromDate, 'DD/MM/YYYY');
        const toDate = moment(this.toDate, 'DD/MM/YYYY');
        // console.log(result);

        result.forEach((e: any) => {
          const commDateStr = e.commDate.split(' ')[0];
          const commDate = moment(commDateStr, 'MM/DD/YYYY');

          if (
            commDate.isSameOrAfter(startOfYear) &&
            commDate.isSameOrBefore(today)
          ) {
            this.yearCommission += e.commAmount;
            // console.log(commDate," ", toDate)
          }
          if (
            commDate.isSameOrAfter(startOfMonth) &&
            commDate.isSameOrBefore(today)
          ) {
            this.monthCommission += e.commAmount;
            // console.log(commDate," ", toDate)
          }

          if (commDate.isSame(today)) {
            this.todayCommission += e.commAmount;
          }
        });
      });
  }

  loadDashboardWallet() {
    const today = moment();
    const startOfYear = moment().startOf('year');
    const startOfMonth = moment().startOf('month');
    const userCode =
      this.overrideUserCode?.toUpperCase() ||
      this.currentUser.userCode.toUpperCase();
    const userType = this.overrideUserType || this.currentUser.userType;
    const toDate = this.overrideToDate || this.toDate;
    const fromDate = this.overrideFromDate || this.fromDate;
    const partnerId = this.overridePartnerId || this.currentUser.userId;
    const requestPayload = {
      topupId: 0,
      userCode: userCode,
      partnerId: 0,
      status: '',
      beneficiarybank: '',
      fromDate: fromDate,
      toDate: toDate,
      repType: 's',
    };
    //   console.log(requestPayload)
    this.reportService
      .searchTopUpReport(requestPayload)
      .subscribe((result: any) => {
        if (result) {
          // console.log(result);
          result.forEach((e: any) => {
            if (e.status === 'A') {
              const depositDateStr = e.depositDate.split(' ')[0];
              const depositDate = moment(depositDateStr, 'YYYY/MM/DD');

              if (
                depositDate.isSameOrAfter(startOfYear) &&
                depositDate.isSameOrBefore(today)
              ) {
                this.yearTopup += e.amount;
                // console.log(depositDate," ", today)
              }
              if (
                depositDate.isSameOrAfter(startOfMonth) &&
                depositDate.isSameOrBefore(today)
              ) {
                this.monthTopup += e.amount;
                // console.log(commDate," ", toDate)
              }

              if (depositDate.isSame(today)) {
                this.todayTopup += e.amount;
              }
            }
          });
        }
      });
  }

loadPGTopup() {
  const userCode =
    this.overrideUserCode?.toUpperCase() || this.currentUser.userCode.toUpperCase();
  const userType = this.overrideUserType || this.currentUser.userType;
  const toDate = this.overrideToDate || this.toDate; // in DD/MM/YYYY
  const fromDate = this.overrideFromDate || this.fromDate;
  const partnerId = this.overridePartnerId || this.currentUser.userId;


  const requestPayload = {
            userCode: userCode,
            partnerId: partnerId,
            userType: userType,
            toDate: toDate,
            fromDate: fromDate
}
        this.reportService.searchDistributorTransactionSummary(requestPayload).subscribe((result: any) => {
            this.pgData = result.pgSummary || [];
            this.pgDataSource.data = this.pgData;
            this.calculatePGTotals();
        });
 
}


}
