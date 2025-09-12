import {Token} from "../models/tokens";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export function create() {
    const token: Token = await prisma.token.create({
        data: {
            name: "Bitcoin",
            code: "BTC",
            status: 1,
            created_by: "admin",
            created_at: BigInt(Date.now()),
            updated_at: BigInt(Date.now()),
        },
    });

    console.log(token);
}