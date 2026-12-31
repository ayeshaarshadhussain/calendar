import fs from "node:fs";
import path from "node:path";
const files = {};
for (const f of fs.readdirSync("dist", { recursive: true })) {
  if (f.startsWith("server") || f.startsWith(".")) continue;
  let name = "dist/" + f;
  if (fs.statSync(name).isDirectory()) continue;
  let type = {
    ".js": "text/javascript",
    ".css": "text/css",
    ".html": "text/html",
    ".mp3": "audio/mpeg",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".webp": "image/webp",
  }[path.extname(f)];
  if (type)
    files["/" + f.replaceAll("\\", "/")] = [
      type,
      fs.readFileSync(name, "base64"),
    ];
}
fs.mkdirSync("dist/server", { recursive: true });
fs.mkdirSync("dist/.openai", { recursive: true });
fs.copyFileSync(".openai/hosting.json", "dist/.openai/hosting.json");
fs.writeFileSync(
  "dist/server/index.js",
  "const files=" +
    JSON.stringify(files) +
    ";\n" +
    fs.readFileSync("server/weather.js", "utf8") +
    "\n" +
    fs.readFileSync("worker/index.js", "utf8"),
);
