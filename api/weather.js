import { weather } from "../server/weather.js";
export default async function handler(req, res) {
  const result = await weather(new URL(req.url, "https://localhost").search);
  res.setHeader("Cache-Control", "private, no-store");
  res.status(200).json(result);
}
