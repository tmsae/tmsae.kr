export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "tmsae.kr" || url.protocol === "http:") {
      if (url.hostname === "tmsae.kr") url.hostname = "www.tmsae.kr";
      url.protocol = "https:";
      return Response.redirect(url.href, 307);
    }
    if (url.pathname === "/") url.pathname = "/index.html";
    const asset = await env.ASSETS.fetch(new Request(url, request));
    const response = new Response(asset.body, asset);
    response.headers.set("Strict-Transport-Security", "max-age=63072000");
    response.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
    return response;
  }
};
