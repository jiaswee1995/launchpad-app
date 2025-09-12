import { body, param, query } from "express-validator";

export const getPriceRequest = [
    query("amount").optional().isInt({ min: 1 }).withMessage("amount 必须是大于 0 的整数")
]

export const createTokenRequest = [
    body("typ").isInt(),
    body("token_name").isString().isLength({ min: 3 }).withMessage("Token名称至少 3 个字符"),
    body("token_code").isString().isLength({ min: 3, max: 3 }).withMessage("Token代号至少 3 个字符"),
    body("supply").isInt(),
    body("base_price")
        .isString()
        .matches(/^\d+(\.\d{1,18})?$/) // 支持最多18位小数
        .withMessage("base_price 必须是合法数字，且小数点后最多18位"),
    body("k_rate")
        .isString()
        .matches(/^\d+(\.\d{1,18})?$/) // 支持最多18位小数
        .withMessage("k_rate 必须是合法数字，且小数点后最多18位"),
]

export const BuyTokenRequest = [
    body("token_id").isInt(),
    body("amount").isInt(),
]

export const SellTokenRequest = [
    body("token_id").isInt(),
    body("amount").isInt(),
]