import {publicClient, walletClient} from "../utils/viem";
import {formatEther, parseEther} from "viem";
import {db} from "../db";
import {tokens} from "../db/schema";
import {eq} from "drizzle-orm";
const TokenFactoryAbi = require("../../artifacts/contracts/TokenFactory.sol/TokenFactory.json");
const BondingCurveTokenAbi = require("../../artifacts/contracts/TokenFactory.sol/BondingCurveToken.json");

const factoryAddress = "0x83ebb7e9e8b889a61d8cb70dd9ad055a05a1edd5";
const tokenAddress = "0x64B714Cd9955e3F9Feb22a3f82276cBa78bFe194";

export async function createToken(typ: number, token_name: string, token_code: string, base_price: string, k_rate: string, supply: bigint) {
    return await db.transaction(async (tx) => {
        const [inserted] = await tx.insert(tokens).values({
            name: token_name,
            code: token_code,
            status: 1,
            created_by: "admin",
            created_at: Date.now(),
            updated_at: Date.now(),
            deleted_at: 0,
            icon: `${token_code}${Date.now()}.png`,
            contract_addr: ""
        }).returning();
        //执行逻辑
        try {
            let functionName = typ === 1 ? "createBondingCurveToken" : "createStandardToken"
            let args = typ === 1 ? [token_name, token_code, parseEther(base_price), parseEther(k_rate)] : [token_name, token_code, supply]

            const txHash = await walletClient.writeContract({
                address: factoryAddress,
                abi: TokenFactoryAbi.abi,
                functionName,
                args,
            });
            console.log("✅ Transaction sent:", txHash);

            // 2. 等待确认
            const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });

            // 3. 获取日志并匹配 TokenCreated
            const logs = await publicClient.getLogs({
                address: factoryAddress,
                event: {
                    type: "event",
                    name: "TokenCreated",
                    inputs: [
                        { indexed: false, type: "address", name: "tokenAddress" },
                        { indexed: false, type: "string", name: "name" },
                        { indexed: false, type: "string", name: "symbol" },
                        { indexed: false, type: "uint256", name: "supply" },
                        { indexed: false, type: "string", name: "tokenType" },
                    ],
                } as const,
                fromBlock: receipt.blockNumber,
                toBlock: receipt.blockNumber,
            });

            if (logs.length > 0) {
                const event = logs[0];
                await tx.update(tokens)
                    .set({ contract_addr:  event.args.tokenAddress})
                    .where(eq(tokens.id, inserted.id));
                return {status: true, data: {
                        txHash,
                        tokenAddress: event.args.tokenAddress,
                        name: event.args.name,
                        symbol: event.args.symbol,
                    }};
            } else {
                return {status: false, msg: "No TokenCreated event found in tx logs"}
            }
        }catch (e){
            return {status: false, msg: "Unexpected error"}
        }
    });
}

export async function getPrice(amount: bigint) {
    const price: bigint = await publicClient.readContract({
        address: tokenAddress,
        abi: BondingCurveTokenAbi.abi,
        functionName: "getPrice",
        args: [amount],
    }) as bigint;

    return {status: true, data:{price: formatEther(price), currency: "ETH"}}
}
