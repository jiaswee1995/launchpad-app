import axios from 'axios';
import {getAccessToken, removeAccessToken} from "../hooks/auth";
// import { removeRememberMe } from "../hooks/cookies";

// 创建 Axios 实例
const apiClient = axios.create({
    baseURL: (import.meta.env.VITE_API_URL ?? '') + '/api', // 替换成你的基础 URL
    timeout: 300000, // 请求超时时间
    // timeout: 60000, // 请求超时时间
});

// 请求拦截器
apiClient.interceptors.request.use(
    (config: any) => {
        // 添加 token 等逻辑
        // const token = getAccessToken();
        const token = getAccessToken();
        if (token) {
            config.headers['Authorization'] = `${token}`;
        }

        // 非 PUT 请求时，设置 Content-Type
        if (config.method?.toLowerCase() !== 'put') {
            if (!config.headers['Content-Type']) {
                if (config.data instanceof FormData) {
                    // 如果是 FormData 类型，不设置 Content-Type，axios 会自动处理
                    config.headers['Content-Type'] = 'multipart/form-data';
                } else {
                    // 默认设置为 application/json
                    config.headers['Content-Type'] = 'application/json';
                }
            }
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// 响应拦截器
apiClient.interceptors.response.use(
    (response: any) => {
        if (response.data?.code !== 0) {
            if (response.data?.code === 10003) {
                removeAccessToken();
                // removeRememberMe();
                window.location.replace("/login");
            }
            // message.error(response.data?.message).then(r => console.log(response.data?.message))
        }
        return response.data;
    }, // 返回数据部分
    (error) => {
        console.error('API 请求错误：', error);
        return Promise.reject(error);
    }
);

// 封装常用请求方法
export const api = {
    get: <T = any>(url: string, params?: Record<string, any>) =>
        apiClient.get<T>(url, {params}),
    post: <T = any>(url: string, data?: Record<string, any>) =>
        apiClient.post<T>(url, data),
    put: <T = any>(url: string, data?: Record<string, any>, config?: any) =>
        apiClient.put<T>(url, data, config),
    delete: <T = any>(url: string, params?: Record<string, any>) =>
        apiClient.delete<T>(url, {params}),
};

export const unexpectedReport = (log?: string) => {
    return {code: -1, data: [], message: log ?? "unexpected_error"};
}
