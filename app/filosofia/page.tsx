import Image from "next/image";
import Link from "next/link";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Filosofía",
  "El origen, el oficio y la cocina habitada. Así entiende Basque Wood el diseño de cocinas de madera en Navarra.",
  "/filosofia",
  "/images/philosophy-wood.jpg",
);

const principles = [
  {
    number: "01",
    title: (
      <>
        Raíces <em>vascas</em>
      </>
    ),
    text: "Fabricación local en Navarra con esencia del norte. La cercanía, la honestidad y el respeto por el entorno definen cada proyecto de Basque Wood.",
  },
  {
    number: "02",
    title: (
      <>
        El valor del <em>oficio</em>
      </>
    ),
    text: "Atención a cada veta, unión y ensamble. Nuestros ebanistas combinan tecnología de precisión con acabados manuales irrepetibles.",
  },
  {
    number: "03",
    title: (
      <>
        La <em>cocina</em> habitada
      </>
    ),
    text: "Más que mobiliario: diseñamos el centro neurálgico de la casa, un espacio ergonómico y acogedor creado para cocinar y reunirse.",
  },
];

const materials = [
  {
    number: "01",
    name: "Madera natural",
    text: "Chapas y macizos de roble y nogal cuya veta hace visible el paso del tiempo, aportando calidez y autenticidad.",
    image: "/images/material-wood.jpg",
    alt: "Muestra de madera natural de roble, con la veta visible.",
  },
  {
    number: "02",
    name: "Lacas tacto seda",
    text: "Acabados mates ultrasedosos (en versiones brillo, seda y texturizada) de alta resistencia y estética serena.",
    image: "/images/material-lacquer.jpg",
    alt: "Muestra de laca tacto seda, acabado mate para frentes de cocina.",
  },
  {
    number: "03",
    name: "Maderas recuperadas",
    text: "Maderas centenarias rescatadas y restauradas por nuestros artesanos, con marcas e historia propia.",
    image: "/images/material-reclaimed.jpg",
    alt: "Madera recuperada con marcas del tiempo, restaurada para una cocina.",
  },
  {
    number: "04",
    name: "Latón patinado artesanalmente",
    text: "Piezas de acero latonado trabajadas a mano capa a capa para islas y frentes con personalidad única.",
    image: "/images/material-brass.jpg",
    alt: "Latón patinado a mano para islas y frentes de cocina.",
  },
  {
    number: "05",
    name: "Aluminio",
    text: "Perfiles y estructuras de ligereza visual y precisión técnica que dialogan con la calidez de la madera.",
    image: "/images/material-aluminium.jpg",
    alt: "Perfil de aluminio, estructura ligera que acompaña a la madera.",
  },
];

export default function PhilosophyPage() {
  return (
    <main>
      <section className="split">
        <div>
          <p className="eyebrow">Basque Wood / Filosofía</p>
          <h1 className="display">
            El origen inspira.
            <br />
            El oficio transforma.
          </h1>
          <p className="lede wide">
            Nuestra historia nace del vínculo con la cultura vasca, el respeto por los materiales
            nobles y el valor de la carpintería bien hecha.
          </p>
          <p className="body-copy">
            Entendemos el diseño de cocinas como un equilibrio entre la tradición artesanal y las
            necesidades del hogar contemporáneo.
          </p>
        </div>
        <Image
          src="/images/philosophy-wood.jpg"
          alt="Detalle de ebanistería y veta en un mueble de madera."
          width={495}
          height={600}
          className="portrait"
          priority
        />
      </section>

      <section className="principles">
        {principles.map((item) => (
          <article key={item.number}>
            <p className="eyebrow">{item.number}</p>
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </article>
        ))}
      </section>
      <div className="mark-band">
        <Image src="/images/sheep-pair.jpg" alt="Ovejas, símbolo de Basque Wood." width={310} height={132} />
      </div>

      <section className="section">
        <p className="section-label">La materia como punto de partida</p>
        <h2 className="display mid">Texturas con carácter.</h2>
        <p className="lede wide">
          Seleccionamos materiales nobles, duraderos y fáciles de mantener para personalizar cada
          proyecto de cocina.
        </p>
        <div className="materials">
          {materials.map((material) => (
            <article key={material.number} className="material">
              <Image src={material.image} alt={material.alt} width={518} height={208} />
              <div>
                <p className="eyebrow">{material.number} / Material</p>
                <h3>{material.name}</h3>
                <p>{material.text}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="caption">
          Imágenes orientativas de materiales; no representan acabados ni referencias específicos.
        </p>
      </section>

      <section className="closing">
        <h2>Tu forma de vivir, nuestro punto de partida.</h2>
        <Link className="button button-dark" href="/contacto">
          Hablemos de tu proyecto →
        </Link>
        <Image src="/images/sheep-pair.jpg" alt="" width={310} height={132} className="closing-mark" aria-hidden="true" />
      </section>
    </main>
  );
}
