import type { Project } from "@/data/projects";

export type AlbumEditorial = { description: string; seo_title: string; seo_description: string };

// These descriptions refer only to the photographs and occasions already published.
export const albumEditorialDefaults: Record<string, AlbumEditorial> = {
  "matrimonio-all-aperto": {
    "description": "Una cerimonia sotto un arco in giardino, le tavole del ricevimento a bordo piscina e la festa che continua dopo il tramonto. Questo album fotografico segue il matrimonio attraverso momenti e ambienti diversi: gli sguardi degli sposi durante il rito, il ballo sotto le luci e il taglio della torta fra le fontane luminose. Le immagini d’insieme della villa e i dettagli della giornata si alternano ai ritratti, per restituire sia le persone sia il luogo in cui si incontrano. Sfoglia la selezione per conoscere il racconto fotografico di Flight P.R.",
    "seo_title": "Matrimonio all’aperto: reportage fotografico",
    "seo_description": "Il reportage di un matrimonio all’aperto: cerimonia in giardino, ricevimento a bordo piscina e festa serale. Sfoglia l’album di Flight P.R."
  },
  "18-silvia": {
    "description": "Il diciottesimo di Silvia raccontato attraverso i ritratti in giardino, gli incontri con gli ospiti e i momenti della festa. L’abito color oro e l’allestimento con palloncini dorati accompagnano la prima parte della selezione; poi il racconto passa al ballo, agli abbracci e alle fotografie davanti alle fontane luminose. L’album si chiude con gli invitati riuniti intorno alla torta. Una sequenza fotografica che mette insieme dettagli, persone e cambi di atmosfera, per mostrare come Flight P.R. racconta un compleanno dalle foto individuali ai ricordi condivisi.",
    "seo_title": "18 anni di Silvia: album fotografico del diciottesimo",
    "seo_description": "Il diciottesimo di Silvia nelle fotografie di Flight P.R.: ritratti in giardino, abbracci, balli e torta con gli invitati. Sfoglia l’album."
  },
  "18-viola": {
    "description": "Dai ritratti lungo il viale del giardino ai balli con le amiche: il diciottesimo di Viola prende forma in una selezione di fotografie dedicate a momenti diversi della festa. I fiori e l’abito rosa caratterizzano i ritratti iniziali; gli abbracci, il brindisi a tavola e la pista da ballo portano il racconto fra gli invitati. Le fotografie intorno alla torta riuniscono infine la festeggiata e il gruppo. L’album di Flight P.R. permette di passare dai dettagli della preparazione del ritratto alle relazioni e all’energia del compleanno.",
    "seo_title": "18 anni di Viola: fotografie della festa di compleanno",
    "seo_description": "Ritratti in giardino, brindisi e balli per il diciottesimo di Viola. Scopri la selezione fotografica della festa nell’album di Flight P.R."
  },
  "50-compleanno": {
    "description": "Un cinquantesimo compleanno fra cena, brindisi e balli in sala. La selezione fotografica alterna i ritratti del festeggiato ai gesti degli invitati: i sorrisi, le bottiglie pronte per il brindisi e il momento al microfono durante la cena. L’ingresso fra gli ospiti e le fontane luminose introduce l’atmosfera della festa, che prosegue fino alla torta e alla fotografia di gruppo. In questo album Flight P.R. raccoglie sia gli episodi condivisi con tutta la sala sia i piccoli incontri che rendono personale il racconto di un compleanno.",
    "seo_title": "50° compleanno: fotografie di cena, brindisi e festa",
    "seo_description": "Un cinquantesimo compleanno raccontato da Flight P.R.: cena, brindisi, balli e fotografie con gli invitati. Scopri l’album della festa."
  },
  "60-fabio": {
    "description": "La musica attraversa questo sessantesimo compleanno: il festeggiato al sassofono, la chitarra, la voce al microfono e la band riunita sul palco. Le fotografie seguono il passaggio dal concerto ai balli degli ospiti, affiancando ai musicisti i dettagli della sala e le persone che partecipano alla serata. Il momento della torta e la foto finale di gruppo completano la selezione. L’album di Flight P.R. racconta così un compleanno in cui palco e festa si incontrano, con immagini dedicate tanto all’esecuzione musicale quanto ai momenti vissuti insieme.",
    "seo_title": "60° compleanno: album fotografico tra musica e festa",
    "seo_description": "Il racconto fotografico di un sessantesimo compleanno con musica dal vivo, balli e torta. Sfoglia l’album della festa realizzato da Flight P.R."
  },
  "couture-sposa": {
    "description": "Una selezione fotografica dedicata alla moda sposa, fra passerella, ritratti e preparazione nel backstage. Le fotografie mostrano veli, gioielli, ricami e abiti in movimento, alternando le uscite in passerella ai dettagli dell’acconciatura e ai ritratti accanto alle vetrate. Il bianco degli abiti si affianca al rosso e al colore della passerella, fino al saluto finale delle modelle. In questo album Flight P.R. riunisce i diversi punti di vista di un racconto di moda: il capo, la persona che lo indossa e il lavoro che precede la sfilata.",
    "seo_title": "Couture sposa: fotografie di sfilata e backstage",
    "seo_description": "Abiti da sposa, ritratti e preparazione nel backstage: scopri le fotografie di moda e passerella nella selezione Couture sposa di Flight P.R."
  }
};

export function albumEditorial(project: Project): AlbumEditorial {
  const fallback = albumEditorialDefaults[project.slug];
  const description = project.description?.trim() || fallback?.description || `L’album «${project.title}» raccoglie una selezione fotografica di Flight P.R. dedicata a ${project.occasion.toLocaleLowerCase("it-IT")}. Sfoglia le immagini per conoscere i momenti e i dettagli del progetto, apri le fotografie per vederle in grande e contattaci per raccontarci il servizio che stai cercando.`;
  return {
    description,
    seo_title: project.seo_title?.trim() || fallback?.seo_title || `${project.title} — Album fotografico`.slice(0, 160).trim(),
    seo_description: project.seo_description?.trim() || fallback?.seo_description || `${project.title}: ${project.occasion.toLocaleLowerCase("it-IT")} nelle fotografie di Flight P.R. Sfoglia la selezione del progetto e scopri il nostro portfolio.`.slice(0, 320).trim(),
  };
}
