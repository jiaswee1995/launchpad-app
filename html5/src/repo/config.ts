import {api, unexpectedReport} from "./base";

interface envInterface {
    lastUpdate: number;
    s3Url?: string;
}

export let Env: envInterface = {lastUpdate: 0, s3Url: ""};

export const getEnv = async () => {
    try {
        const res: any = await api.post('/heartbeat', {});
        if (Env.lastUpdate > 0 && (res?.data?.data?.last_update - Env.lastUpdate) > 10){
            window.location.reload();
        }
        Env = {lastUpdate: res?.data?.data?.last_update, s3Url: res?.data?.data?.s3_public_url};
    }catch (e){
        return unexpectedReport();
    }
};