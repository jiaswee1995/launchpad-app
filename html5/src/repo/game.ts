import {api, unexpectedReport} from "./base";

export const game_start = async (game_type:string, data: any) => {
    try {
        return await api.post(`/${game_type}/start`, data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const game_end = async (game_type:string, data: any) => {
    try {
        return await api.post(`/${game_type}/end`, data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const game_deposit = async (game_type:string, data: any) => {
    try {
        return await api.post(`/${game_type}/deposit`, data);
    } catch (e) {
        return unexpectedReport();
    }
};

export const game_withdraw = async (game_type:string, data: any) => {
    try {
        return await api.post(`/${game_type}/withdraw`, data);
    } catch (e) {
        return unexpectedReport();
    }
};
