export default {
  async fetch(req, env) {
    let path = new URL(req.url).pathname;
    if (path === "/api/weather")
      return Response.json(await weather(new URL(req.url).search), {
        headers: { "Cache-Control": "private,no-store" },
      });
    const resource = files[path === "/" ? "/index.html" : path];
    if (!resource) return new Response("Not found", { status: 404 });
    const [type, bytes] = resource;
    return new Response(
      Uint8Array.from(atob(bytes), (c) => c.charCodeAt(0)),
      {
        headers: {
          "Content-Type": type,
          "Cache-Control":
            type === "text/html" ? "no-cache" : "public,max-age=3600",
        },
      },
    );
  },
};
