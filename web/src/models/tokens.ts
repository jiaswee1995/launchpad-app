export interface Token {
    id: bigint;         // bigint → TS 里推荐用 bigint 类型
    name: string;
    code: string;
    status: number;
    created_by: string;
    created_at: bigint; // timestamp 存 bigint
    updated_at: bigint;
    deleted_at: bigint;
    icon: string;
}
