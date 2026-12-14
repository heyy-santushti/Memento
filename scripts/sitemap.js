/* Writes sitemap.xml with your real domain. Set SITE_URL before building. */
const fs = require("fs");
const path = require("path");

const site = (process.env.SITE_URL || process.env.URL || "https://example.com").replace(/\/$/, "");
const pages = ["", "/food", "/movies", "/events", "/workshops", "/classes", "/explore", "/weekend", "/about", "/contact"];
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
  .map((p) => `  <url><loc>${site}${p || "/"}</loc></url>`)
  .join("\n")}\n</urlset>\n`;

fs.writeFileSync(path.join(__dirname, "..", "public", "sitemap.xml"), xml);
fs.writeFileSync(
  path.join(__dirname, "..", "public", "robots.txt"),
  `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /dashboard\nSitemap: ${site}/sitemap.xml\n`,
);
