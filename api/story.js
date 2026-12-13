import { readFile } from "node:fs/promises";
import { join } from "node:path";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.setHeader("Allow", "GET");
    return res.end(JSON.stringify({ error: "Method not allowed" }));
  }
  try {
    const raw = await readFile(
      join(process.cwd(), "public", "story.json"),
      "utf8",
    );
    res.statusCode = 200;
    res.end(raw);
  } catch {
    res.statusCode = 500;
    res.end(JSON.stringify({ error: "Story unavailable" }));
  }
}
