import { EventEmitter, Injectable, Output } from '@angular/core';
import * as $ from 'jquery';
import { AepsComponent } from 'src/app/modules/service/aeps/aeps.component';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root'
})
export class BioMatricCaptureService {
    url: any = "";
    finalUrl = "";
    MethodInfo = "";
    MethodCapture = "";
    finalport = "";
    env = environment.biometricDeviceEnv;
    constructor() {
    }
    getHttpError(jqXHR: any) {
        var err = "Unhandled Exception";
        if (jqXHR.status === 0) {
            err = 'Service Unavailable';
        } else if (jqXHR.status == 404) {
            err = 'Requested page not found';
        } else if (jqXHR.status == 500) {
            err = 'Internal Server Error';
        } else {
            err = 'Unhandled Error';
        }
        return err;
    }

    discoverAvdm(format:any,wadh:any) {
        var OldPort = true;
        var SuccessFlag = 0;
        var primaryUrl = "http://127.0.0.1:";
        try {
            var protocol = window.location.href;
            if (protocol.indexOf("https") >= 0) {
                primaryUrl = "http://127.0.0.1:";
            }
        } catch (e) { }

        //alert("Please wait while discovering port from 11100 to 11120.\nThis will take some time.");
        for (var i = 11100; i <= 11120; i++) {
            if (primaryUrl == "https://127.0.0.1:" && OldPort == true) {
                i = 8005;
            }
            var verb = "RDSERVICE";
            var err = "";
            SuccessFlag = 0;
            var res;
            // $.support.cors = true;
            var httpStaus = false;
            var jsonstr = "";
            var data = new Object();
            var obj = new Object();
            var caller = this;
            $.ajax({
                type: "RDSERVICE",
                async: false,
                url: primaryUrl + i.toString(),
                contentType: "text/xml; charset=utf-8",
                processData: false,
                cache: false,
                crossDomain: true,
                success: function (data) {
                    httpStaus = true;
                    res = { httpStaus: httpStaus, data: data };
                    caller.finalUrl = primaryUrl + i.toString();
                    var $doc = $.parseXML(data);
                    var CmbData1 = $($doc).find('RDService').attr('status');
                    var CmbData2 = $($doc).find('RDService').attr('info') || '';
                    if (RegExp('\\b' + 'Mantra' + '\\b').test(CmbData2) == true) {
                        SuccessFlag = 1;
                        return;
                    }
                },
                error: function (jqXHR, ajaxOptions, thrownError) {
                    if (i == 8005 && OldPort == true) {
                        OldPort = false;
                        i = 11099;
                    }
                },
            });
            if (SuccessFlag == 1) {
                break;
            }
        }
        if (SuccessFlag == 0) {
            alert("Connection failed Please try again.");
        }
        return this.CaptureAvdm(this,format,wadh);
    }

    CaptureAvdm(caller: BioMatricCaptureService,format:any,wadh:any) {
        var fCount = 1; var fType = 2; var pidver = '2.0'; var timeout = 10000;

        var XML = '<?xml version="1.0"?> <PidOptions ver="1.0"> <Opts fCount="' + fCount + '" fType="' + fType + '" format="' + format + '" pidVer="' + pidver + '" timeout="' + timeout + '" env="' + this.env + '" wadh="' + wadh + '" /><CustOpts><Param name="mantrakey" value="" /></CustOpts> </PidOptions>';

        var verb = "CAPTURE"; var err = ""; var res;
        // $.support.cors = true;
        var httpStaus = false;
        var jsonstr = "";
        $.ajax({
            type: "CAPTURE",
            async: false,
            crossDomain: true,
            url: caller.finalUrl,//"http://127.0.0.1:11100",//this.finalUrl + this.MethodCapture,
            data: XML,
            contentType: "text/xml; charset=utf-8",
            processData: false,
            success: function (data) {
                httpStaus = true;
                res = { httpStaus: httpStaus, data: data };
                var $doc = $.parseXML(data);
                var ErrMessage = $($doc).find('Resp').attr('errInfo');
                var Message = $($doc).find('Resp').attr('errCode');
                if (Message == "0") {
                    res = { httpStaus: httpStaus, result: data, statusCode: Message };
                }
                else {
                    //alert('Failed to Captured Biometric due to ' + ErrMessage);
                    res = { httpStaus: httpStaus, result: data, statusCode: Message };
                }
            },
            error: function (jqXHR, ajaxOptions, thrownError) {
                // alert(thrownError);
                res = { httpStaus: false, err: caller.getHttpError(jqXHR) };
            },
        });

        return res;
    }

    CaptureMor(callback: any, component: any,format:any,wadh:any) {
        var url = "https://localhost:11100/capture";
        var PIDOPTS = '<PidOptions ver=\"1.0\">' + '<Opts fCount=\"1\" fType=\"2\" iCount=\"\" iType=\"\" pCount=\"\" pType=\"\" format=\"'+format+'\" pidVer=\"2.0\" timeout=\"10000\" otp=\"\" wadh=\"'+wadh+'\" posh=\"\"/>' + '</PidOptions>';
        var xhr: XMLHttpRequest;
        var ua = window.navigator.userAgent;
        var msie = ua.indexOf("MSIE ");
        var caller = this;
        if (msie > 0 || !!navigator.userAgent.match(/Trident.*rv\:11\./)) // If Internet Explorer, return version number
        {
            //IE browser
            xhr = new XMLHttpRequest();// new ActiveXObject("Microsoft.XMLHTTP");
        } else {
            //other browser
            xhr = new XMLHttpRequest();
        }
        xhr.open('CAPTURE', url, true);
        xhr.setRequestHeader("Content-Type", "text/xml");
        xhr.setRequestHeader("Accept", "text/xml");
        xhr.onreadystatechange = function () {
            if (xhr.readyState == 4) {
                var status = xhr.status;
                var $doc = $.parseXML(xhr.responseText);
                var ErrMessage = $($doc).find('Resp').attr('errInfo');
                var Message = $($doc).find('Resp').attr('errCode');
                if (status == 200) {
                    var morphoResponseText = { httpStaus: status, result: xhr.responseText, statusCode: Message };
                    callback(morphoResponseText, component);
                } else {
                    console.log(xhr.responseText);
                }
            }
        };
        xhr.send(PIDOPTS);
    }
}