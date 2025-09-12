import { Request, Response } from "express";
import {createToken, getPrice} from "../services/token.service";
import {on_failure, on_success, on_unexpected} from "../utils/response";

export function health(req: Request, res: Response) {
    on_success(res, {msg: "bad_health", data: {timestamp: new Date().toISOString()}});
}

export function bad_health(req: Request, res: Response) {
    on_failure(res, {msg: "bad_health"});
}

export async function create_token(req: Request, res: Response) {
    try {
        const result = await createToken(req.body.typ, req.body.token_name, req.body.token_code, req.body.base_price, req.body.k_rate, req.body.supply);
        if (!result?.status){
            on_failure(res, result);
            return
        }
        on_success(res, result);
    } catch (err: any) {
        on_unexpected(res, err)
    }
}

export async function buy_token(req: Request, res: Response) {
    try {
        const result = await createToken(req.body.typ, req.body.token_name, req.body.token_code, req.body.base_price, req.body.k_rate, req.body.supply);
        if (!result?.status){
            on_failure(res, result);
            return
        }
        on_success(res, result);
    } catch (err: any) {
        on_unexpected(res, err)
    }
}

export async function sell_token(req: Request, res: Response) {
    try {
        const result = await createToken(req.body.typ, req.body.token_name, req.body.token_code, req.body.base_price, req.body.k_rate, req.body.supply);
        if (!result?.status){
            on_failure(res, result);
            return
        }
        on_success(res, result);
    } catch (err: any) {
        on_unexpected(res, err)
    }
}

export async function get_prices(req: Request, res: Response) {
    try {
        const amount = BigInt(req.query.amount as string);
        const result = await getPrice(amount);
        if (!result?.status){
            on_failure(res, result);
            return
        }
        on_success(res, result);
    } catch (err: any) {
        on_unexpected(res, err)
    }
}
