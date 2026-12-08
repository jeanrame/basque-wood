import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Filosofía" };

export default function PhilosophyPage() {
  return (
    <main className="interior">
      <p className="eyebrow">Basque Wood / Filosofía</p>
      <h1>El origen inspira. El oficio transforma.</h1>
      <p className="lede">
        Raíces vascas, el valor del oficio y la cocina como lugar de encuentro.
      </p>
      <Link className="button button-line" href="/contacto">
        Hablemos de tu proyecto →
      </Link>
    </main>
  );
}
