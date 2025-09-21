import { environment } from "src/environments/environment";

export class ServiceModel {
    currentUser: any;
    getTransactionpayload(controls: any) {
        this.currentUser = JSON.parse(sessionStorage.getItem('currentUser') || '');
        const payload = {
            "partnerId": controls.partnerId || this.currentUser.userId,
            "serviceId": controls.serviceId || 0,
            "agencyId": controls.agencyId || 0,
            "tranReference": "",
            "tranReference1": "",
            "tranType": controls.transType || '',
            "tranDesc": controls.transDesc || '',
            "tranAmount": controls.transAmt,
            "tranFee": controls.transfees || 0,
            "status": controls.status || 'P',
            "udf1": controls.udf1 || '',
            "udf2": controls.udf2 || '',
            "udf3": controls.udf3 || '',
            "udf4": controls.udf4 || '',
            "udf5": controls.udf5 || '',
            "udf6": controls.udf6 || '',
            "udf7": controls.udf7 || '',
            "udf8": controls.udf8 || '',
            "udf9": controls.udf9 || '',
            "udf10": controls.udf10 || '',
            "udf11": controls.udf11 || '',
            "userBy": this.currentUser.userCode.toUpperCase(),
            "tranVia": controls.transVia || 'W',
            "sessionId": this.currentUser.sessionId,
            "stateResp":controls.stateResp,
            "OTP":controls.OTP,
        }
        return payload;
    }
}

export class serviceProp{
    partnerId:any;
    serviceId:any;
    agencyId:any;
    transType:any;
    transDesc:any;
    transAmt:any;
    transfees:any;
    status:any;
    udf1:any;
    udf2:any;
    udf3:any;
    udf4:any;
    udf5:any;
    udf6:any;
    udf7:any;
    udf8:any;
    udf9:any;
    udf10:any;
    udf11:any;
    transVia:any;
    sessionId:any;
    stateResp:any;
    OTP:any
}