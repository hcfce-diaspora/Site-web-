/**
 * Génération des pages statiques (pour Google et les réseaux sociaux) : chaque page est rendue
 * en HTML complet au moment de la construction du site, puis l'application prend le relais dans le navigateur.
 */
import { prerenderToNodeStream } from "react-dom/static";
import { StaticRouter } from "react-router";
import App from "./App";

export { PAGES, headTags, seoFor } from "./lib/seo";
export { SITE } from "./lib/site";

export async function render(url: string): Promise<string> {
  const { prelude } = await prerenderToNodeStream(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>,
  );
  const decoder = new TextDecoder();
  let html = "";
  for await (const chunk of prelude as unknown as AsyncIterable<Uint8Array>) html += decoder.decode(chunk, { stream: true });
  return html;
}
