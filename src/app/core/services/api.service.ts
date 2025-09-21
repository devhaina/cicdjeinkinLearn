import { Injectable } from '@angular/core';
import { HttpClient, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  endpoint = environment.Setting.BaseAPIUrl;
  constructor(private http: HttpClient) {}

  setHeaders(parameters?: any): HttpHeaders {
    const Authorization = sessionStorage.getItem('AccessToken') || '';
    const token = sessionStorage.getItem('sessionkey') || '';

    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
    });

    // Set Authorization and token if available
    if (Authorization) {
      headers = headers.set('Authorization', Authorization);
    }

    if (token) {
      headers = headers.set('token', token);
    }

    // Optional: Add outlet-specific header
    if (parameters?.OutletId) {
      headers = headers.set('X-Ipay-Outlet-Id', parameters.OutletId.toString());
    }

    return headers;
  }

  setParams(parameters: any) {
    let params = new HttpParams();
    if (parameters) {
      for (const i in parameters) {
        if (parameters[i] != null) {
          params = params.append(i, parameters[i]);
        }
      }
    }
    return params;
  }

  get(url: string, parameters?: any): Observable<any> {
    const headers = this.setHeaders(parameters);
    const params = this.setParams(parameters);
    return this.http.get<any>(`${this.endpoint}/${url}`, { headers, params });
  }

  getDownload(url: string,): Observable<any> {
    const headers = this.setHeaders();
     
    return this.http.get<any>(`${this.endpoint}/${url}`, { headers, responseType: 'blob' as 'json' });
  }

  async postAdvanceSearch(url: string, data: any, parameters?: any) {
    const httpAllOptions = {
      headers: new HttpHeaders({
        Authorization: sessionStorage.getItem('AccessToken') || '{}',
        'Content-Type': 'application/json',
      }),
    };
    return await this.http
      .post(`${url}`, data, httpAllOptions)
      .toPromise()
      .catch(this.handleError);
  }

  handleError(error: any) {
    let errorMessage = '';
    if (error.error instanceof ErrorEvent) {
      //client side error
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // server-side error
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    //window.alert(errorMessage);
    return throwError(errorMessage);
  }

  post(url: string, data: any, parameters?: any): Observable<any> {
    const headers = this.setHeaders(data);
    const params = this.setParams(parameters);
    return this.http.post<any>(`${this.endpoint}/${url}`, data, {
      headers,
      params,
    });
  }

  postForLMK(url: string, data: any, parameters?: any): Observable<any> {
    const headers = this.setHeaders(data);
    const params = this.setParams(parameters);
    return this.http.post<any>(`${this.endpoint}/${url}`, data, {
      headers,
      params,
    });
  }

  postSignout(url: string, data: any, parameters?: any): Observable<any> {
    const headers = this.setHeaders(data);
    const params = this.setParams(parameters);
    return this.http.post<any>(`${this.endpoint}/${url}`, data, {
      headers,
      params,
    });
  }

  postGetFile(url: string, data: any, resultType: any): Observable<any> {
    const Headers = this.setHeaders();
    return this.http.post<any>(`${this.endpoint}/${url}`, data, {
      headers: Headers,
      responseType: resultType,
    });
  }

  postGetFileWithEndPoint(
    url: string,
    data: any,
    resultType: any
  ): Observable<any> {
    const Headers = this.setHeaders();
    return this.http.post<any>(url, data, {
      headers: Headers,
      responseType: resultType,
    });
  }
  put(url: string, data: any): Observable<any> {
    const headers = this.setHeaders();
    return this.http.put<any>(`${this.endpoint}/${url}`, data, { headers });
  }

  update(url: string, objectId: string, data: any): Observable<any> {
    const headers = this.setHeaders();
    return this.http.patch<any>(`${this.endpoint}/${url}/${objectId}`, data, {
      headers,
    });
  }

  delete(url: string, objectId: string): Observable<any> {
    const headers = this.setHeaders();
    return this.http.delete(`${this.endpoint}/${url}/${objectId}`, { headers });
  }
  UploadFile(url: string, formData: FormData): Observable<any> {
    let query = {
      ProcessName: formData.get('processName'),
    };
    const Headers = this.setHeaders(query);
    return this.http.post<any>(`${this.endpoint}/${url}`, formData, {
      headers: Headers,
    });
  }

  DeleteFile(url: string, formData: FormData): Observable<any> {
    const Headers = this.setHeaders();
    return this.http.post<any>(`${this.endpoint}/${url}`, formData, {
      headers: Headers,
    });
  }

  downloadfile(
    url: string,
    formData: FormData,
    resultType: any
  ): Observable<any> {
    const Headers = this.setHeaders();
    //Headers['Content-Type'] = 'application/octet-stream';

    return this.http.post<any>(`${this.endpoint}/${url}`, formData, {
      headers: Headers,
      responseType: resultType,
    });
  }

  user_post(url: string, data: any): Observable<any> {
    return this.http.post(`${this.endpoint}/${url}`, data);
  }

  postWithHeader(url: string, data: any) {
    const Headers = this.setHeaders();
    return this.http.post(`${this.endpoint}/${url}`, data, {
      headers: Headers,
    });
  }

  postWithAEPSHeader(url: string, data: any, OutletId: number) {
    const headerParameters = {
      OutletId: OutletId,
    };

    const headers = this.setHeaders(headerParameters);

    return this.http.post(`${this.endpoint}/${url}`, data, {
      headers,
    });
  }

  uploadFileV2(url: string, formData: FormData): Observable<any> {
    const Authorization = sessionStorage.getItem('AccessToken') || '';
    var token = sessionStorage.getItem('sessionkey') || '';
    const headers = new HttpHeaders({
      Authorization: Authorization,
      token: token,
    });
    return this.http.post<any>(`${this.endpoint}/${url}`, formData, {
      headers,
    });
  }
}
