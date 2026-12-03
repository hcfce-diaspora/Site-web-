// Génère une page HTML statique par adresse du site (contenu + balises de référencement),
// ainsi que sitemap.xml et robots.txt. Lancé automatiquement par « npm run build ».
import { mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";

const { render, PAGES, headTags, SITE } = await import(new URL("../dist-ssr/entry-server.js", import.meta.url));
const dist = new URL("../dist/", import.meta.url);
const template = readFileSync(new URL("index.html", dist), "utf8");

for (const page of PAGES) {
  const app = await render(page.path);
  const html = template.replace("<!--head-->", headTags(page)).replace("<!--app-->", app);
  const file = page.path === "/" ? "index.html" : `${page.path.slice(1)}.html`;
  mkdirSync(new URL(".", new URL(file, dist)), { recursive: true });
  writeFileSync(new URL(file, dist), html);
  console.log(`  ✓ ${page.path.padEnd(18)} ${page.title}`);
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.filter((p) => !["/mentions-legales", "/confidentialite"].includes(p.path))
  .map((p) => `  <url><loc>${SITE.url}${p.path}</loc><lastmod>${today}</lastmod><priority>${p.path === "/" ? "1.0" : "0.8"}</priority></url>`)
  .join("\n")}
</urlset>
`;
writeFileSync(new URL("sitemap.xml", dist), sitemap);
writeFileSync(
  new URL("robots.txt", dist),
  SITE.indexable
    ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`
    : `# Développement : le site n'est pas encore indexé (SITE.indexable = false dans src/lib/site.ts).\nUser-agent: *\nDisallow: /\n`,
);
rmSync(new URL("../dist-ssr/", import.meta.url), { recursive: true, force: true });
console.log(`  ✓ sitemap.xml, robots.txt (indexation : ${SITE.indexable ? "ouverte" : "fermée"})`);
