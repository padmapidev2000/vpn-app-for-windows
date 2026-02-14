import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { templateRoutes } from "./routes/templates";
import { smsRoutes } from "./routes/sms";
import { aiRoutes } from "./routes/ai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "salescallback-sms-server" });
});

app.use("/api/templates", templateRoutes);
app.use("/api/sms", smsRoutes);
app.use("/api/ai", aiRoutes);

app.listen(PORT, () => {
  console.log(`SalesCallBack SMS Server running on port ${PORT}`);
});
