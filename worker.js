export default {
  fetch(request, env) {
    const url = new URL(request.url);
    // Keep bookmarks to the former local article working.
    if (["/sopro", "/sopro/", "/sopro/index.html"].includes(url.pathname)) {
      return Response.redirect("https://davi-1337.github.io/posts/sopro.html", 308);
    }
    if (url.protocol === "http:" && ["davi.fly", "www.davi.fly"].includes(url.hostname)) {
      url.protocol = "https:";
      return Response.redirect(url, 308);
    }
    return env.ASSETS.fetch(request);
  },
};
