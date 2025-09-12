import app from "./app";
import { initDB } from "./db";

const PORT = process.env.PORT || 8080;

(async () => {
    try{
        await initDB(); // 初始化数据库连接
    }catch (err) {
        throw new Error(err instanceof Error ? err.message : String(err));
    }

    app.listen(PORT, () => {
        console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
})();
