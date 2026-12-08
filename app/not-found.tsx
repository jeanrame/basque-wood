import Link from "next/link";

export default function NotFound() {
  return (
    <main className="interior">
      <p className="eyebrow">Basque Wood</p>
      <h1>Esta página no está.</h1>
      <Link className="button button-line" href="/">
        Volver al inicio →
      </Link>
    </main>
  );
}
