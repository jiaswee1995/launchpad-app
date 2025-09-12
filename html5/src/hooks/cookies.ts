// import Cookies from "js-cookie";
// import CryptoJS from "crypto-js";
//
// /**
//  * 获取 Access Token Cookies
//  */
// export function getRememberMe(): string {
//     return Cookies.get(CryptoJS.MD5("uutalk_remember_me").toString()) ?? "";
// }
//
// /**
//  * 获取 Access Token Cookies
//  */
// export function removeRememberMe(): void {
//     return Cookies.remove(CryptoJS.MD5("uutalk_remember_me").toString());
// }