import {Response} from "express";

export function on_success(res: Response, result: any){
    res.json({ code: 0, msg: "OK", data: result?.data ?? null });
}

export function on_failure(res: Response, result: any){
    res.json({ code: -1, data: result?.data ?? null, msg: result?.msg});
}

export function on_unexpected(res: Response, result: any){
    res.json({ code: 500, data: result?.data, msg: result?.message});
}