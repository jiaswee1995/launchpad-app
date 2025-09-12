import { createWalletClient, http, createPublicClient } from "viem";
import { sepolia } from "viem/chains";
import * as dotenv from "dotenv";
import {privateKeyToAccount} from "viem/accounts";

dotenv.config();

const privateKey = process.env.PRIVATE_KEY as `0x${string}`;
const account = privateKeyToAccount(privateKey)

export const publicClient = createPublicClient({
    chain: sepolia,
    transport: http(process.env.RPC_URL),
});

export const walletClient = createWalletClient({
    chain: sepolia,
    transport: http(process.env.RPC_URL),
    account
});
