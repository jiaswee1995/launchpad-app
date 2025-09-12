import { Request, Response, NextFunction } from "express";
import { validationResult, ValidationChain } from "express-validator";

/**
 * 通用参数校验中间件 (TS)
 * @param validations - 校验规则数组
 */
export function validate(validations: ValidationChain[]) {
    return async (req: Request, res: Response, next: NextFunction) => {
        await Promise.all(validations.map((validation) => validation.run(req)));

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                code: 400,
                message: "参数验证失败",
                errors: errors.array().map((err: any) => ({
                    field: err.param,
                    message: err.msg,
                })),
            });
        }

        next();
    };
}
