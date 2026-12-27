import files from "./dist/files.json" with { type: "json" };

export default {
  fetch(request) {
    const url = new URL(request.url);
    if (url.hostname === "tmsae.kr" || url.protocol === "http:") {
      if (url.hostname === "tmsae.kr") url.hostname = "www.tmsae.kr";
      url.protocol = "https:";
      return Response.redirect(url.href, 307);
    }
    const key = url.pathname === "/" ? "/index.html" : url.pathname;
    const found = Object.hasOwn(files, key);
    const mime = found && key === "/index.html" ? "text/html" : "text/plain";
    return new Response(request.method === "HEAD" ? null : found ? files[key] : "Not Found", {
      status: found ? 200 : 404,
      headers: {
        "Content-Type": mime + "; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
        "Strict-Transport-Security": "max-age=63072000"
      }
    });
  }
};
