import { drizzle } from "drizzle-orm/node-postgres";
import { Client } from "pg";
import dotenv from "dotenv";

dotenv.config();

const {
    DB_HOST = "localhost",
    DB_USER = "postgres",
    DB_PASS = "",
    DB_NAME = "mydb",
    DB_PORT = "5432",
    DB_SSL = "false",
} = process.env;

const client = new Client({
    host: DB_HOST,
    port: Number(DB_PORT),
    user: DB_USER,
    password: DB_PASS,
    database: DB_NAME,
    ssl: DB_SSL === "true" ? { rejectUnauthorized: false } : false,
});

export const db = drizzle(client);

export async function initDB() {
    try {
        await client.connect();
        console.log("✅ PostgreSQL connected successfully (Drizzle).");
    } catch (error) {
        console.error("❌ Unable to connect to PostgreSQL:", error);
        process.exit(1);
    }
}
