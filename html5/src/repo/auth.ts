import {api, unexpectedReport} from "./base";
import {getOrCreateDeviceId} from "../hooks/device";

export const login = async (data: any) => {
    try {
        data.device_id = getOrCreateDeviceId();
        return await api.post("/login", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const register = async (data: any) => {
    try {
        data.device_id = getOrCreateDeviceId();
        return await api.post("/register", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const logout = async (data: any) => {
    try {
        data.device_id = getOrCreateDeviceId();
        return await api.post("/logout", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const save_subscription = async (data: any) => {
    try {
        return await api.post("/save-subscription", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const save_public_subscription = async (data: any) => {
    try {
        return await api.post("/save-public-subscription", data);
    } catch (e) {
        return unexpectedReport();
    }
};

