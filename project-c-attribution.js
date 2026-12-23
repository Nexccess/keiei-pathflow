/* Project C: bounded source attribution. No storage or new network requests. */
(function () {
  "use strict";
  var allowed = ["facebook","hatena","threads","note","linkedin","google_search","bing_search","article_unknown"];
  var social = ["facebook","hatena","threads","note","linkedin"];
  var slug = /^[a-z0-9][a-z0-9-]{0,63}$/;
  var u = new URL(window.location.href);
  var match = u.pathname.match(/^\/column\/([a-z0-9][a-z0-9-]{0,63})\.html$/);
  var article = u.searchParams.get("project_c_article") || "";
  var source = u.searchParams.get("project_c_source") || "";
  if (allowed.indexOf(source) === -1 || !slug.test(article)) {
    source = "";
    article = "";
  }
  var utm = u.searchParams.get("utm_source");
  if (match && u.searchParams.get("utm_campaign") === "project_c" &&
      u.searchParams.get("utm_medium") === "organic_social" && social.indexOf(utm) !== -1) {
    source = utm;
    article = match[1];
  }
  if (match && !source) {
    article = match[1];
    var host = "";
    try { host = new URL(document.referrer).hostname; } catch (e) {}
    source = /^(www\.)?google\.(com|co\.jp)$/.test(host) ? "google_search" :
      /^(www\.)?bing\.com$/.test(host) ? "bing_search" : "article_unknown";
  }
  if (!source || !article) return;
  window.projectCAttribution = {project_c_source:source,project_c_article:article};
  function decorate() {
    document.querySelectorAll("a[href]").forEach(function(a) {
      try {
        var target = new URL(a.getAttribute("href"),u);
        if (target.protocol !== "https:") return;
        var own = target.hostname === "keiei.pathflow.org" &&
          (target.pathname === "/" || /^\/column\/[a-z0-9][a-z0-9-]{0,63}\.html$/.test(target.pathname));
        var corporate = ["nexccess.com","www.nexccess.com"].indexOf(target.hostname) !== -1 &&
          target.pathname === "/" && target.hash === "#contact";
        if (!own && !corporate) return;
        target.searchParams.set("project_c_source",source);
        target.searchParams.set("project_c_article",article);
        a.setAttribute("href",target.href);
      } catch (e) {}
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",decorate);
  else decorate();
}());
