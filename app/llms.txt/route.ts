import { albumEditorial } from "@/lib/portfolio/editorial";
import { publishedProjects } from "@/lib/portfolio/server";
import { absoluteUrl } from "@/lib/seo";

function clean(value: string) { return value.replace(/[\r\n<>]/g, " ").replaceAll("[", " ").replaceAll("]", " ").trim(); }
export async function GET() {
  const albums = await publishedProjects();
  const text = [
    "# Flight P.R. — Flight Personal Recording",
    "",
    "> Agenzia di produzione di contenuti visivi: fotografia, video e riprese aeree con drone, dall’ideazione alla post-produzione. Servizi per matrimoni, feste, eventi e progetti di comunicazione in Italia.",
    "",
    "## Pagine principali",
    `- [Home](${absoluteUrl("/")}): presentazione dell’agenzia e dei servizi.`,
    `- [Matrimoni](${absoluteUrl("/matrimoni")}): fotografia, film e riprese aeree per il racconto della giornata.`,
    `- [Portfolio](${absoluteUrl("/portfolio")}): album fotografici pubblicati, tra matrimoni, compleanni e moda.`,
    `- [Contatti](${absoluteUrl("/contatti")}): richieste di disponibilità, informazioni e preventivo.`,
    "",
    "## Album pubblicati",
    ...albums.map((album) => `- [${clean(album.title)}](${absoluteUrl(`/portfolio/${album.slug}`)}): ${clean(albumEditorial(album).seo_description)}`),
    "",
    "## Contatti e riferimenti",
    "- Nome: Flight P.R. / Flight Personal Recording.",
    "- Titolare: Flight P.R. di Simone Angelini.",
    "- Sede: Viale Bruno Pelizzi 163, 00173 Roma, Italia.",
    "- Email: info@flightpr.it.",
    "- Telefono e WhatsApp: +39 371 399 1692.",
    "- Partita IVA: IT18244501005.",
    "- Instagram: https://instagram.com/flight_pr.",
    "- Il servizio, le modalità e i tempi di consegna vengono definiti per il singolo progetto. Per disponibilità e condizioni fare riferimento al contatto diretto e al preventivo.",
    "",
    "## Informative",
    `- [Privacy](${absoluteUrl("/privacy")})`,
    `- [Cookie policy](${absoluteUrl("/cookie-policy")})`,
    "",
  ].join("\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=0, must-revalidate", "X-Content-Type-Options": "nosniff" } });
}
