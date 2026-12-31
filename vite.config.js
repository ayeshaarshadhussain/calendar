import { weather } from "./server/weather.js";
const install = (server) => {
  server.middlewares.use("/api/weather", async (req, res) => {
    res.setHeader("content-type", "application/json");
    res.end(
      JSON.stringify(
        await weather(new URL(req.url, "https://localhost").search),
      ),
    );
  });
};
export default {
  plugins: [
    {
      name: "daybloom-weather",
      configureServer: install,
      configurePreviewServer: install,
    },
  ],
};
