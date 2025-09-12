import {api, unexpectedReport} from "./base";

export const balance = async (data: any) => {
    try {
        return await api.post(`/balance`, data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const get_address = async (data: any) => {
    try {
        return await api.post(`/ewt/address`, data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const confirm_topup = async (data: any) => {
    try {
        return await api.post(`/ewt/topup/confirm`, data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const cancel_topup = async (data: any) => {
    try {
        return await api.post(`/ewt/topup/cancel`, data);
    } catch (e) {
        return unexpectedReport();
    }
};