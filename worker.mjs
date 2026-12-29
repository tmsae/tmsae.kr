const pages = ["en", "ko", "ja", "es", "zh-Hans", "zh-Hant"];
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const slug = path.slice(1).replace(/(?:\.html|\/)$/i, "");
    const page = pages.flatMap(l=>[l,l+"/guide"]).find(name => name.toLowerCase() === slug.toLowerCase());
    if (page) url.pathname = "/" + page;
    if (path === "/index.html") url.pathname = "/";
    if (url.hostname === "tmsae.kr" || url.protocol === "http:" || url.pathname !== path) {
      if (url.hostname === "tmsae.kr") url.hostname = "www.tmsae.kr";
      url.protocol = "https:";
      return Response.redirect(url.href, url.pathname === path ? 307 : 308);
    }
    if (page) url.pathname += ".html";
    if (url.pathname === "/") url.pathname = "/index.html";
    const asset = await env.ASSETS.fetch(new Request(url, request));
    const response = new Response(asset.body, asset);
    response.headers.set("Strict-Transport-Security", "max-age=63072000");
    response.headers.set("Cache-Control", "public, max-age=0, must-revalidate");
    return response;
  }
};
