// import CryptoJS from 'crypto-js';
// import {getRememberMe} from "./cookies";

/**
 * 初始化 Access Token
 */
// export function initAccessToken() {
//     let t = getRememberMe();
//     if (t !== ""){
//         keepAccessToken(t);
//     }
// }

/**
 * 获取 Access Token
 */
export function setAccessToken(token: string) {
    return localStorage.setItem("token", token);
}

/**
 * 获取 Access Token
 */
export function getAccessToken(): string {
    return localStorage.getItem("token") ?? "";
}

/**
 * 保存 Access Token
 */
export function keepAccessToken(token: string): void {
    localStorage.setItem("token", token);
}

/**
 * 删除 Access Token
 */
export function removeAccessToken(): void {
    localStorage.setItem("token", "");
    window.location.replace('/')
}
