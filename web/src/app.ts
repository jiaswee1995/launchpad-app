import express from "express";
import cors from "cors";
import routes from "./routes";

const app = express();

app.use(cors());
app.use(express.json());

// 挂载路由
app.use("/api", routes);

export default app;
