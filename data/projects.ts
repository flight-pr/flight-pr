export type AlbumPhoto = { src: string; alt: string };

export type Project = {
  slug: string;
  title: string;
  occasion: string;
  cover: string;
  images: AlbumPhoto[];
  description?: string;
  seo_title?: string;
  seo_description?: string;
  updated_at?: string;
};

export const projects: Project[] = [
  {
    slug: "matrimonio-all-aperto",
    title: "Matrimonio all’aperto",
    occasion: "Matrimonio",
    cover: "/media/selezione/portfolio/matrimonio-all-aperto/cover.webp",
    images: [
      { src: "/media/selezione/portfolio/matrimonio-all-aperto/01.webp", alt: "Gli sposi al taglio della torta tra fontane luminose" },
      { src: "/media/selezione/portfolio/matrimonio-all-aperto/02.webp", alt: "La villa e la piscina viste dall’alto" },
      { src: "/media/selezione/portfolio/matrimonio-all-aperto/03.webp", alt: "La tavola del ricevimento allestita a bordo piscina" },
      { src: "/media/selezione/portfolio/matrimonio-all-aperto/04.webp", alt: "Gli sposi sotto l’arco della cerimonia" },
      { src: "/media/selezione/portfolio/matrimonio-all-aperto/05.webp", alt: "La sposa sorride allo sposo durante la cerimonia" },
      { src: "/media/selezione/portfolio/matrimonio-all-aperto/06.webp", alt: "Gli sposi ballano sotto le luci del ricevimento" },
      { src: "/media/selezione/portfolio/matrimonio-all-aperto/07.webp", alt: "Gli sposi si baciano davanti alla torta" },
      { src: "/media/selezione/portfolio/matrimonio-all-aperto/08.webp", alt: "La location del matrimonio illuminata di notte" },
    ],
  },
  {
    slug: "18-silvia",
    title: "18 Silvia",
    occasion: "Diciottesimo",
    cover: "/media/selezione/portfolio/18-silvia/cover.webp",
    images: [
      { src: "/media/selezione/portfolio/18-silvia/01.webp", alt: "Silvia sotto l’arco del giardino illuminato" },
      { src: "/media/selezione/portfolio/18-silvia/02.webp", alt: "Ritratto di Silvia in abito color oro" },
      { src: "/media/selezione/portfolio/18-silvia/03.webp", alt: "Silvia riceve un bacio sulle guance" },
      { src: "/media/selezione/portfolio/18-silvia/04.webp", alt: "L’allestimento con palloncini dorati" },
      { src: "/media/selezione/portfolio/18-silvia/05.webp", alt: "Silvia con due ospiti in giardino" },
      { src: "/media/selezione/portfolio/18-silvia/06.webp", alt: "Silvia balla tra gli invitati" },
      { src: "/media/selezione/portfolio/18-silvia/07.webp", alt: "Silvia abbraccia un ospite sulla pista da ballo" },
      { src: "/media/selezione/portfolio/18-silvia/08.webp", alt: "Silvia davanti alle fontane luminose" },
      { src: "/media/selezione/portfolio/18-silvia/09.webp", alt: "Gli invitati riuniti attorno alla torta" },
    ],
  },
  {
    slug: "18-viola",
    title: "18 Viola",
    occasion: "Diciottesimo",
    cover: "/media/selezione/portfolio/18-viola/cover.webp",
    images: [
      { src: "/media/selezione/portfolio/18-viola/01.webp", alt: "Viola in abito rosa lungo il viale del giardino" },
      { src: "/media/selezione/portfolio/18-viola/02.webp", alt: "Viola posa accanto al tronco di un albero" },
      { src: "/media/selezione/portfolio/18-viola/03.webp", alt: "Ritratto di Viola tra i fiori" },
      { src: "/media/selezione/portfolio/18-viola/04.webp", alt: "Viola abbraccia un’invitata" },
      { src: "/media/selezione/portfolio/18-viola/05.webp", alt: "Il brindisi degli invitati a tavola" },
      { src: "/media/selezione/portfolio/18-viola/06.webp", alt: "Viola balla con le amiche" },
      { src: "/media/selezione/portfolio/18-viola/07.webp", alt: "Un abbraccio sulla pista da ballo" },
      { src: "/media/selezione/portfolio/18-viola/08.webp", alt: "Viola alza le braccia davanti alla torta accesa" },
      { src: "/media/selezione/portfolio/18-viola/09.webp", alt: "Foto di gruppo attorno alla torta" },
    ],
  },
  {
    slug: "50-compleanno",
    title: "50° compleanno",
    occasion: "Compleanno",
    cover: "/media/selezione/portfolio/50-compleanno/cover.webp",
    images: [
      { src: "/media/selezione/portfolio/50-compleanno/01.webp", alt: "Il festeggiato e un’invitata si sorridono" },
      { src: "/media/selezione/portfolio/50-compleanno/02.webp", alt: "Le bottiglie pronte per il brindisi" },
      { src: "/media/selezione/portfolio/50-compleanno/03.webp", alt: "Tre invitate brindano" },
      { src: "/media/selezione/portfolio/50-compleanno/04.webp", alt: "Gli invitati ballano in sala" },
      { src: "/media/selezione/portfolio/50-compleanno/05.webp", alt: "Il festeggiato al microfono durante la cena" },
      { src: "/media/selezione/portfolio/50-compleanno/06.webp", alt: "Il festeggiato entra tra gli ospiti e le fontane luminose" },
      { src: "/media/selezione/portfolio/50-compleanno/07.webp", alt: "Brindisi davanti alla torta" },
      { src: "/media/selezione/portfolio/50-compleanno/08.webp", alt: "Foto di gruppo con gli invitati" },
    ],
  },
  {
    slug: "60-fabio",
    title: "60° compleanno",
    occasion: "Compleanno",
    cover: "/media/selezione/portfolio/60-fabio/cover.webp",
    images: [
      { src: "/media/selezione/portfolio/60-fabio/01.webp", alt: "Il festeggiato suona il sassofono" },
      { src: "/media/selezione/portfolio/60-fabio/02.webp", alt: "La decorazione della sala con un’auto in miniatura" },
      { src: "/media/selezione/portfolio/60-fabio/03.webp", alt: "Il chitarrista durante il concerto" },
      { src: "/media/selezione/portfolio/60-fabio/04.webp", alt: "La cantante al microfono" },
      { src: "/media/selezione/portfolio/60-fabio/05.webp", alt: "La band riunita sul palco" },
      { src: "/media/selezione/portfolio/60-fabio/06.webp", alt: "Gli ospiti ballano durante la festa" },
      { src: "/media/selezione/portfolio/60-fabio/07.webp", alt: "Il festeggiato alza le braccia davanti alla torta" },
      { src: "/media/selezione/portfolio/60-fabio/08.webp", alt: "Foto finale di gruppo" },
    ],
  },
  {
    slug: "couture-sposa",
    title: "Couture sposa",
    occasion: "Moda e passerella",
    cover: "/media/selezione/portfolio/couture-sposa/cover.webp",
    images: [
      { src: "/media/selezione/portfolio/couture-sposa/01.webp", alt: "Un abito corto e un velo aperto in passerella" },
      { src: "/media/selezione/portfolio/couture-sposa/02.webp", alt: "Ritratto di una modella accanto alle vetrate" },
      { src: "/media/selezione/portfolio/couture-sposa/03.webp", alt: "La preparazione di un’acconciatura nel backstage" },
      { src: "/media/selezione/portfolio/couture-sposa/04.webp", alt: "Un ritratto in passerella con velo e gioielli" },
      { src: "/media/selezione/portfolio/couture-sposa/05.webp", alt: "Una modella sfila in abito rosso" },
      { src: "/media/selezione/portfolio/couture-sposa/06.webp", alt: "Un abito bianco in movimento sulla passerella" },
      { src: "/media/selezione/portfolio/couture-sposa/07.webp", alt: "Un abito ricamato sulla passerella blu" },
      { src: "/media/selezione/portfolio/couture-sposa/08.webp", alt: "Il saluto finale delle modelle" },
    ],
  },
];

export const getProject = (slug: string) => projects.find((project) => project.slug === slug);
