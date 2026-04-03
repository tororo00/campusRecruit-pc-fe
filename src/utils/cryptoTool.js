const CryptoJS = require('crypto-js');  //引用AES源码js
const keyBytes = CryptoJS.enc.Utf8.parse('63ca0d3f90f844928d236e132a1fee45');
const ivBytes = CryptoJS.enc.Hex.parse('0000000000000000'); // Java 中的 iv 是16个字节的0

function Encrypt(data) {
    const encrypted = CryptoJS.AES.encrypt(data, keyBytes, {
        iv: ivBytes,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
    });

    return encrypted.toString(); // 返回 Base64 编码的字符串
}

function Decrypt(encryptedData) {
    const decrypted = CryptoJS.AES.decrypt(encryptedData, keyBytes, {
        iv: ivBytes,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
    });
    const decryptedStr = decrypted.toString(CryptoJS.enc.Utf8);
    try {
        const tempJson = JSON.parse(decryptedStr);
        return tempJson;
    } catch (error) {
        return decryptedStr;
    }
}

export {
    Decrypt ,
    Encrypt
}

// import { Encrypt } from "~/utils/cryptoTool";
// crypto:true,
// parseResponse: res => {
//   let { data={} } = res
//   return data
// },