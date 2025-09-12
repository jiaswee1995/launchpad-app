import { pgTable, serial, varchar, bigint, integer } from "drizzle-orm/pg-core";

export const tokens = pgTable("tokens", {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 100 }).notNull(),
    code: varchar("code", { length: 15 }).notNull(),
    status: integer("status").default(0),
    created_by: varchar("created_by", { length: 100 }).default(""),
    created_at: bigint("created_at", { mode: "number" }).default(0),
    updated_at: bigint("updated_at", { mode: "number" }).default(0),
    deleted_at: bigint("deleted_at", { mode: "number" }).default(0),
    icon: varchar("icon", { length: 255 }).default(""),
    contract_addr: varchar("contract_addr", { length: 255 }).default(""),
});

// 自动推导 TypeScript 类型
export type Token = typeof tokens.$inferSelect;   // SELECT 出来的类型
export type NewToken = typeof tokens.$inferInsert; // 插入用的类型
