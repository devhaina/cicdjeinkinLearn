import { Injectable } from '@angular/core';
import * as moment from 'moment';
import { formatDate } from '@angular/common';
import { ApiService } from './api.service';
import { durationInYears } from '@progress/kendo-date-math';
import { environment } from 'src/environments/environment';
@Injectable({
  providedIn: 'root',
})
export class CommonService {
  biometricDeviceList = [
    { Key: 'Mantra', Value: 'Mantra' },
    { Key: 'Morpho', Value: 'Morpho' },
  ];
  fileExtension = ['jpg', 'jpeg', 'png', 'pdf'];
  csvfileExtension = ['csv'];
  constructor(private api: ApiService) {}

  numberToWords(event: any, isAmount?: boolean) {
    const numWords = require('num-words');
    if (isAmount) return numWords(event);
    else return numWords(event.target.value);
  }

  numberLength(number: any) {
    return number.length;
  }
  toFullDateTimeString(date: any): string {
    if (!date) return '';

    const d = date instanceof Date ? date : new Date(date);

    const yyyy = d.getFullYear();
    const mm = ('0' + (d.getMonth() + 1)).slice(-2);
    const dd = ('0' + d.getDate()).slice(-2);
    const hh = ('0' + d.getHours()).slice(-2);
    const mi = ('0' + d.getMinutes()).slice(-2);
    const ss = ('0' + d.getSeconds()).slice(-2);

    return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
  }

  getDateForCalender(value: any) {
    const d = value ? new Date(value) : new Date();
    return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() };
  }

  getDateFormat(date: any, isCompare?: any) {
    let day = date?.day.toString().length == 2 ? date.day : '0' + date?.day;
    let month =
      date?.month.toString().length == 2 ? date.month : '0' + date?.month;
    if (isCompare) {
      return `${date.year}-${month}-${day}`;
    } else {
      return `${day}/${month}/${date.year}`;
    }
  }

  dateFormatter(params: any, format?: any) {
    if (params.value == '0001-01-01T00:00:00') {
      return '';
    } else if (params == null) {
      return '';
    } else if (params.value == null) {
      return '';
    } else if (format === 'D') return moment(params.value).format('DD/MM/YYYY');
    else return moment(params.value).format('DD/MM/YYYY HH:mm:ss');
  }

  fromDateShouldSmallToToDate(fromDate: any, toDate: any) {
    let fromdate = formatDate(
      new Date(this.getDateFormat(fromDate, true)),
      'yyyy-MM-dd',
      'en_US'
    );
    let todate = formatDate(
      new Date(this.getDateFormat(toDate, true)),
      'yyyy-MM-dd',
      'en_US'
    );
    if (todate > fromdate || fromdate === todate) {
      return true;
    } else {
      return false;
    }
  }

  //Number Check from 1-9
  numberValueEmptyCheck(value: any) {
    if (value !== undefined && value !== null && value !== '') {
      var pattern = new RegExp('^[1-9]|10$}');
      var result = pattern.test(value);
      return result;
    } else {
      return false;
    }
  }

  //String Empty Check
  stringValueEmptyCheck(value: any) {
    if (value !== undefined && value !== null && value !== '') {
      return true;
    } else {
      return false;
    }
  }

  //Input control accept number only
  numberOnly(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  //Input control accept number only
  numberAndDecimalOnly(event: any): boolean {
    let charCode = event.which ? event.which : event.keyCode;
    if (charCode != 46 && charCode > 31 && (charCode < 48 || charCode > 57))
      return false;
    return true;
  }

  //Input control accept text only
  textOnly(event: any): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (
      (charCode > 64 && charCode < 91) ||
      (charCode > 96 && charCode < 123) ||
      charCode == 32
    )
      return true;
    else return false;
  }

  //check Valid file
  isValidFile(fileName: any) {
    let filetype = fileName.split('.').pop().toLowerCase();
    if (this.fileExtension.includes(filetype)) {
      return true;
    } else {
      return false;
    }
  }

  //check Valid file
  isValidCsvFile(fileName: any) {
    let filetype = fileName.split('.').pop().toLowerCase();
    if (this.csvfileExtension.includes(filetype)) {
      return true;
    } else {
      return false;
    }
  }

  //check repeat mobile digit
  repetativeMobileCheck(param: any) {
    if (
      param == '0000000000' ||
      param == '1111111111' ||
      param == '2222222222' ||
      param == '3333333333' ||
      param == '4444444444' ||
      param == '5555555555' ||
      param == '6666666666' ||
      param == '7777777777' ||
      param == '8888888888' ||
      param == '9999999999' ||
      param == '1234567890' ||
      param == '0123456789'
    ) {
      return true;
    }
    return false;
  }

  isNumber(value?: string | number): boolean {
    return value != null && value !== '' && !isNaN(Number(value.toString()));
  }

  calculateAge(dob: any) {
    const start = new Date(dob);
    const end = new Date();
    return durationInYears(start, end);
  }

  mobileFormate(mobile: any) {
    if (mobile) {
      return '(XXX)XXX-' + mobile.substring(mobile.length - 4);
    }
    return '';
  }

  aadhaarFormate(aadhar: any) {
    if (aadhar) {
      return 'XXXXXXXX-' + aadhar.substring(aadhar.length - 4);
    }
    return '';
  }

  cardFormate(cardno: any) {
    if (cardno) {
      return 'XXXXXXXXXXXX-' + cardno.substring(cardno.length - 4);
    }
    return '';
  }

  validatePhone(event: any) {
    var specialKeys: Array<string> = [
      'Backspace',
      'Tab',
      'End',
      'Home',
      'Del',
      'Delete',
    ];
    if (specialKeys.indexOf(event.key) !== -1) {
      return;
    }
    var val = event.target.value + event.key;
    const regex = environment.regex.phone;
    if (!val.match(regex)) {
      event.preventDefault();
    }
  }

  getMasterData(masterData: any) {
    {
      const data = {
        id: masterData.id,
        status: masterData.status,
        listFor: masterData.listfor,
      };

      return this.api.postWithHeader('Master/MasterData', data);
    }
  }

  getServiceList(payload: any) {
    return this.api.postWithHeader('Transaction/ServiceList', payload);
  }

  downloadFile(fileUrl: any) {
    return this.api.postGetFile(
      'Common/FileDownload?fileUrl=' + fileUrl,
      null,
      'blob'
    );
  }

  calculateTxnFees(amount: number, serviceId: number = 0) {
    return this.api.get(
      'dmt/DMTTxnFee?TxnAmount=' + amount + '&ServiceId=' + serviceId
    );
  }

  dmtTxnFeeByServiceId(amount: number, serviceId: number = 0) {
    return this.api.get(
      'dmt/DMTTxnFeeByServiceId?TxnAmount=' + amount + '&ServiceId=' + serviceId
    );
  }

  imageToBase64(fileUrl: string) {
    return this.api.get('Common/ImageTobase64?fileUrl=' + fileUrl);
  }

  getRechargePlan(ConsumerNo: any, Type: any, opCode: any) {
    return this.api.get(
      'RechargePlanAPI/GetPlanAPI?ConsumerNo=' +
        ConsumerNo +
        '&Type=' +
        Type +
        '&ApiPlanCode=' +
        opCode
    );
  }

  getCardType(cardnumber: any) {
    cardnumber = cardnumber.replace(/\s/g, '');
    if (environment.regex.VisaRgExp.test(cardnumber) == true) {
      return 'VISA';
    } else if (environment.regex.MasterRgExp.test(cardnumber) == true) {
      return 'Mastercard';
    } else if (environment.regex.AmExpRgExp.test(cardnumber) == true) {
      return 'AMEX';
    } else if (environment.regex.DiscoverExp.test(cardnumber) == true) {
      return 'Discover';
    } else if (environment.regex.DinerRgExp.test(cardnumber) == true) {
      return 'Dinersclub';
    } else if (environment.regex.BlancheExp.test(cardnumber) == true) {
      return 'Carteblanche';
    }
  }

  getStatusIcon(params: any) {
    let newText = '';
    let keyData = params.node.data.status;
    if (keyData == 'F' || keyData == 'X') {
      newText = `<span class="ant-badge-status-dot" style="background: rgb(230, 13, 13);"></span> ${params.node.data.statusName??params.node.data.status}`;
    } else if (keyData == 'A' || keyData == 'S') {
      newText = `<span class="ant-badge-status-dot" style="background: rgb(0, 172, 27);"></span> ${params.node.data.statusName??params.node.data.status}`;
    } else {
      newText = `<span class="ant-badge-status-dot" style="background: rgb(255,213,0);"></span> ${params.node.data.statusName??params.node.data.status}`;
    }
    return newText;
  }

  getStatusIconV2(params: any) {
    let newText = '';
    let keyData = params.node.data.isActive;
    if (!keyData) {
      newText = `<span class="ant-badge-status-dot" style="background: rgb(230, 13, 13);"></span> Disabled`;
    } else if (keyData) {
      newText = `<span class="ant-badge-status-dot" style="background: rgb(0, 172, 27);"></span> Enabled`;
    } else {
      newText = `<span class="ant-badge-status-dot" style="background: rgb(255,213,0);"></span> Pending`;
    }
    return newText;
  }

  calculateChargeForGrid(type: any, charge: any) {
    if (type == 'P') {
      return charge / 100;
    } else {
      return charge;
    }
  }

  calculateChargeForSave(type: any, charge: any) {
    if (type == 'P') {
      return charge / 100;
    } else {
      return charge;
    }
  }

  getweekDay(day: any) {
    var weekday = new Array(7);
    weekday[0] = 'Sunday';
    weekday[1] = 'Monday';
    weekday[2] = 'Tuesday';
    weekday[3] = 'Wednesday';
    weekday[4] = 'Thursday';
    weekday[5] = 'Friday';
    weekday[6] = 'Saturday';
    return weekday[day];
  }

  getMonthName(month: any) {
    var months = new Array(
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec'
    );
    return months[month];
  }

  getAggregatorBalance() {
    return this.api.get('common/AggregatorBalance');
  }
}
