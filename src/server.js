import express from "express";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();
  app.use(express.json());

  // In-memory store. Resets on restart; good enough for a dev/demo app.
  const messages = [];
  let nextId = 1;

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", uptime: process.uptime() });
  });

  app.get("/api/messages", (_req, res) => {
    res.json({ messages });
  });

  app.post("/api/messages", (req, res) => {
    const name = String(req.body?.name ?? "").trim();
    const text = String(req.body?.text ?? "").trim();

    if (!name || !text) {
      return res.status(400).json({ error: "Both 'name' and 'text' are required." });
    }
    if (name.length > 60 || text.length > 280) {
      return res.status(400).json({ error: "'name' max 60 chars, 'text' max 280 chars." });
    }

    const entry = { id: nextId++, name, text, createdAt: new Date().toISOString() };
    messages.unshift(entry);
    res.status(201).json(entry);
  });

  app.use(express.static(join(__dirname, "..", "public")));

  return app;
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  const port = Number(process.env.PORT) || 3000;
  const host = process.env.HOST || "0.0.0.0";
  const app = createApp();
  app.listen(port, host, () => {
    console.log(`Guestbook app listening on http://${host}:${port}`);
  });
}
