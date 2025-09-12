// import { useEffect } from 'react';
// import { useNavigate } from 'react-router';
// import {getAccessToken} from "./auth";
// import { jwtDecode } from "jwt-decode";
// import {getEnv} from "../repo/config";
//
// interface DecodedToken {
//     userId: string;
//     exp: number;
//     // Add any other claims present in the token
// }
// /**
//  * 心跳检查 Token 是否存在并有效
//  */
// const useHeartbeatCheck = () => {
//     const navigate = useNavigate();
//
//     useEffect(() => {
//         const checkToken = () => {
//             const token = getAccessToken();
//             if (window.location.pathname === "/" || window.location.pathname === "/login"){
//                 return
//             }
//             if (!token) {
//                 // 如果 Token 不存在，跳转到登录页面
//                 console.log('Token 已失效或不存在，跳转到登录页');
//                 navigate('/login');
//             } else {
//                 console.log('Token 存在');
//                 try {
//                     const decodedToken: DecodedToken = jwtDecode(token);
//                     const expiration = decodedToken.exp;
//                     const currentTime = Math.floor(Date.now() / 1000); // current time in Unix timestamp (seconds)
//                     const timeRemaining = expiration - currentTime; // time remaining in seconds
//
//                     // Check if the token is expiring in the next 5 minutes (300 seconds)
//                     if (timeRemaining <= 300) {
//                         if (timeRemaining % 60 == 0){
//                             console.log('Token NEW');
//                         }
//                     } else {
//                         console.log('Token 有足够的时间');
//                     }
//                 } catch (e) {
//                     console.error('JWT 解析失败:', e);
//                     navigate('/login');
//                 }
//             }
//         };
//
//         // 每隔 5 秒检查一次 Token
//         const interval = setInterval(checkToken, 5000);
//
//         // 组件卸载时清理 interval
//         return () => clearInterval(interval);
//     }, [navigate]);
// };
//
// export default useHeartbeatCheck;
