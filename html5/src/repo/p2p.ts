import {api, unexpectedReport} from "./base";

export const get_list = async (data: any) => {
    try {
        return await api.post(`/p2p/list`, data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const do_buy = async (data: any) => {
    try {
        return await api.post(`/p2p/user/buy`, data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const get_order_history = async (data: any) => {
    try {
        return await api.post(`/p2p/list`, data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const get_my_orders = async (data: any) => {
    try {
        return await api.post(`/p2p/list`, data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const cancel_order = async (data: any) => {
    try {
        return await api.post(`/p2p/list`, data);
    } catch (e) {
        return unexpectedReport();
    }
};