import {api, unexpectedReport} from "./base";

export const settings = async (data: any) => {
    try {
        return await api.post("/settings", data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const update = async (data: any) => {
    try {
        return await api.post("/setting/update", data);
    } catch (e) {
        return unexpectedReport();
    }
};
