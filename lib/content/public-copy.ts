const legacySummary: Record<string, string> = {
  insignia: "La expresión de nuestra identidad.",
  esenciales: "Lo esencial encuentra su lugar.",
  clasicas: "Una mirada que permanece.",
};

const homeSummary: Record<string, string> = {
  insignia: "Cocinas de autor en madera maciza, latón y relieves artesanales.",
  esenciales: "Mobiliario de cocina minimalista de líneas puras y sistema gola.",
  clasicas: "Cocinas enmarcadas que reinterpretan la carpintería tradicional.",
};

const homeSummaryEu: Record<string, string> = {
  insignia: "Egile-sukaldeak egur trinkoz, letoiz eta artisau-erliebeez.",
  esenciales: "Lerro garbiko sukalde-altzari minimalistak, gola sistemarekin.",
  clasicas: "Aroztegi tradizionala berrinterpretatzen duten markodun sukaldeak.",
};

const familyStory: Record<string, string> = {
  insignia:
    "INSIGNIA reúne seis modelos de cocinas de diseño exclusivo que combinan madera maciza, acero latonado, relieves arquitectónicos y acabados artesanales.",
  esenciales:
    "La base arquitectónica del sistema BASQUE WOOD. Puertas lisas, proporciones exactas y materiales honestos disponibles en chapa natural, laca o laminado técnico.",
  clasicas:
    "Reinterpretamos la cocina clásica con proporciones actuales, herrajes de última generación y acabados exclusivos en laca o chapa de madera natural.",
};

const familyStoryEu: Record<string, string> = {
  insignia:
    "INSIGNIAk diseinu esklusiboko sei sukalde-modelo biltzen ditu: egur trinkoa, letoiztatutako altzairua, erliebe arkitektonikoak eta artisau-akaberak.",
  esenciales:
    "BASQUE WOOD sistemaren oinarri arkitektonikoa. Ate lauak, proportzio zehatzak eta material zintzoak, xafla naturalean, lakan edo laminatu teknikoan.",
  clasicas:
    "Sukalde klasikoa berrinterpretatzen dugu, gaur egungo proportzioekin, azken belaunaldiko burdineriarekin eta laka edo egur naturaleko xafla esklusiboekin.",
};

function isDesignedSummary(slug: string, summary: string) {
  const text = summary.trim();
  return (
    text.length === 0 ||
    text === legacySummary[slug] ||
    text === homeSummary[slug] ||
    text === familyStory[slug]
  );
}

export function homeLine(slug: string, summary: string, locale: "es" | "eu" = "es", summaryEu?: string) {
  if (locale === "eu" && summaryEu?.trim()) return summaryEu.trim();
  if (locale === "eu" && homeSummaryEu[slug] && isDesignedSummary(slug, summary)) return homeSummaryEu[slug];
  if (homeSummary[slug] && isDesignedSummary(slug, summary)) return homeSummary[slug];
  return summary;
}

export function familyLine(slug: string, summary: string, locale: "es" | "eu" = "es", summaryEu?: string) {
  if (locale === "eu" && summaryEu?.trim()) return summaryEu.trim();
  if (locale === "eu" && familyStoryEu[slug] && isDesignedSummary(slug, summary)) return familyStoryEu[slug];
  if (familyStory[slug] && isDesignedSummary(slug, summary)) return familyStory[slug];
  return summary;
}

export const archiveProjects = [
  { title: "Omphale", year: "2007", location: "Madrid, España", locationEu: "Madrid, Espainia" },
  { title: "Casa Abat", year: "2010", location: "Barcelona, España", locationEu: "Bartzelona, Espainia" },
  { title: "Hotel Sant Cugat", year: "2015", location: "Sant Cugat, Barcelona, España", locationEu: "Sant Cugat, Bartzelona, Espainia" },
  { title: "Edificio Castilla", year: "2020", location: "El Prat, Barcelona, España", locationEu: "El Prat, Bartzelona, Espainia" },
  { title: "Restaurante Garden Pizza Terrassa", year: "2022", location: "Terrassa, Barcelona, España", locationEu: "Terrassa, Bartzelona, Espainia" },
  { title: "Juzgado entre 3 Jardines", year: "2025", location: "Santa Coloma de Farners, Girona, España", locationEu: "Santa Coloma de Farners, Girona, Espainia" },
  { title: "Avenida Guipuzkoa", year: "2026", location: "Berriozar, Pamplona, España", locationEu: "Berriozar, Iruñea, Espainia" },
] as const;
