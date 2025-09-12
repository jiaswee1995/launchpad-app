import { Router } from "express";
import {health, get_prices, create_token, buy_token, sell_token, bad_health} from "../controllers/health";
import {validate} from "../middlewares/validator";
import {BuyTokenRequest, createTokenRequest, getPriceRequest, SellTokenRequest} from "../models/requests/token";

const router = Router();

router.get("/health", health);
router.get("/bad_health", bad_health);
router.post("/create_token", validate(createTokenRequest), create_token);
router.get("/get_prices", validate(getPriceRequest), get_prices);
router.post("/buy_token", validate(BuyTokenRequest), buy_token);
router.post("/sell_token", validate(SellTokenRequest), sell_token);

export default router;
