import {api, unexpectedReport} from "./base";

export const orders = async (data: any) => {
    try {
        return await api.post("/orders", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const users = async (data: any) => {
    try {
        return await api.post("/users", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const categories = async (data: any) => {
    try {
        return await api.post("/categories", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const add_category = async (data: any) => {
    try {
        return await api.post("/category/add", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const update_category = async (data: any) => {
    try {
        return await api.post("/category/update", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const dishes = async (data: any) => {
    try {
        return await api.post("/dishes", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const add_dish = async (data: any) => {
    try {
        return await api.post("/dish/add", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const update_dish = async (data: any) => {
    try {
        return await api.post("/dish/update", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const dashboard = async (data: any) => {
    try {
        return await api.post("/dashboard", data);
    } catch (e) {
        return unexpectedReport();
    }
};
