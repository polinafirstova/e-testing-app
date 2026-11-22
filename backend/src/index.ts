import cors from "cors";
import dotenv from "dotenv";
import express, { Request, Response } from "express";
import "./db";
import pool, { query } from "./db";
import authRouter from "./routes/auth";
import logsRouter from "./routes/logs";
import questionsRouter from "./routes/questions";
import resultsRouter from "./routes/results";
import { logger } from "./utils/logger";
import { register } from "./utils/metrics";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const APP_VERSION = process.env.APP_VERSION || "v1.0.0";

app.use(cors());
app.use(express.json());

app.get("/healthz", (req: Request, res: Response) => {
  res.status(200).send("OK");
});

app.get("/ready", async (req: Request, res: Response) => {
  try {
    await query("SELECT 1");
    res.status(200).send("Ready");
  } catch (err) {
    logger.error("Readiness check failed: DB is not reachable", { error: err });
    res.status(503).send("Not Ready");
  }
});

app.get("/api/version", (req: Request, res: Response) => {
  logger.info(`Запрос к /api/version, версия: ${APP_VERSION}`);
  res.json({ version: APP_VERSION });
});

app.get("/metrics", async (req: Request, res: Response) => {
  try {
    res.set("Content-Type", register.contentType);
    res.end(await register.metrics());
  } catch (ex) {
    res.status(500).end(ex);
  }
});

app.use("/api/questions", questionsRouter);
app.use("/api/results", resultsRouter);
app.use("/api/auth", authRouter);
app.use("/api/logs", logsRouter);

app.get("/api", (req: Request, res: Response) => {
  logger.info("Проверка работы сервера");
  res.json({ status: "OK", message: "Сервер работает!", version: APP_VERSION });
});

const server = app.listen(PORT, () => {
  logger.info(`Сервер запущен на порту ${PORT}`, {
    url: `http://localhost:${PORT}`,
  });
});

process.on("SIGTERM", () => {
  logger.info("Получен SIGTERM, завершаем работу...");

  server.close(() => {
    logger.info("HTTP-сервер закрыт");

    pool.end(() => {
      logger.info("Пул БД закрыт, выходим");
      process.exit(0);
    });
  });
});
