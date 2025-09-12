import {api, unexpectedReport} from "./base";

export const get_profile = async (data: any) => {
    try {
        return await api.post(`/profile`, data);
    } catch (e) {
        return unexpectedReport();
    }
};
