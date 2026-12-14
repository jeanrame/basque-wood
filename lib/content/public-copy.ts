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

const familyStory: Record<string, string> = {
  insignia:
    "INSIGNIA reúne seis modelos de cocinas de diseño exclusivo que combinan madera maciza, acero latonado, relieves arquitectónicos y acabados artesanales.",
  esenciales:
    "La base arquitectónica del sistema BASQUE WOOD. Puertas lisas, proporciones exactas y materiales honestos disponibles en chapa natural, laca o laminado técnico.",
  clasicas:
    "Reinterpretamos la cocina clásica con proporciones actuales, herrajes de última generación y acabados exclusivos en laca o chapa de madera natural.",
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

export function homeLine(slug: string, summary: string) {
  if (homeSummary[slug] && isDesignedSummary(slug, summary)) return homeSummary[slug];
  return summary;
}

export function familyLine(slug: string, summary: string) {
  if (familyStory[slug] && isDesignedSummary(slug, summary)) return familyStory[slug];
  return summary;
}

export const archiveProjects = [
  { title: "Omphale", year: "2007", location: "Madrid, España" },
  { title: "Casa Abat", year: "2010", location: "Barcelona, España" },
  { title: "Hotel Sant Cugat", year: "2015", location: "Sant Cugat, Barcelona, España" },
  { title: "Edificio Castilla", year: "2020", location: "El Prat, Barcelona, España" },
  { title: "Restaurante Garden Pizza Terrassa", year: "2022", location: "Terrassa, Barcelona, España" },
  { title: "Juzgado entre 3 Jardines", year: "2025", location: "Santa Coloma de Farners, Girona, España" },
  { title: "Avenida Guipuzkoa", year: "2026", location: "Berriozar, Pamplona, España" },
] as const;
