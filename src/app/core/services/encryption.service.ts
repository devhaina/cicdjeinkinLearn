import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';
@Injectable({
  providedIn: 'root'
})
export class EncryptionService {

  appProperties = {
    VALUES: {
      KEY: '61fa626d00ed41f994ad844de0abebca',
      IV: "92f8ae9c6c9947c9"
    }
  }

  constructor() { }

  getRandomNumber() {
    return Math.floor(Math.random() * 900000) + 100000;
  }

  encryptUsingAES256(plaintext: any, rendomNumber?: any) {
    let _key: any;
    if (rendomNumber)
      _key = CryptoJS.enc.Utf8.parse((this.appProperties.VALUES.KEY.substring(0, 26) + rendomNumber));
    else
      _key = CryptoJS.enc.Utf8.parse(this.appProperties.VALUES.KEY);
    
    let _iv = CryptoJS.enc.Utf8.parse(this.appProperties.VALUES.IV);
    let encrypted = CryptoJS.AES.encrypt(
      plaintext, _key, {
      keySize: 32,
      iv: _iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });
    return encrypted.toString();
  }
  decryptUsingAES256(encrypted: any) {
    let _key = CryptoJS.enc.Utf8.parse(this.appProperties.VALUES.KEY);
    let _iv = CryptoJS.enc.Utf8.parse(this.appProperties.VALUES.IV);

    return CryptoJS.AES.decrypt(
      encrypted, _key, {
      keySize: 32,
      iv: _iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    }).toString(CryptoJS.enc.Utf8);
  }
}
