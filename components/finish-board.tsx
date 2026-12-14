"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import type { FinishOption, FinishRef } from "@/lib/finishes";
import { localeFromPath } from "@/lib/i18n";
import { copy } from "@/lib/i18n/copy";

function FinishImage({ image }: { image: string | null }) {
  const [src, setSrc] = useState(image);
  const empty = copy(localeFromPath(usePathname()).locale).shared.noImage;
  if (!src) return <span className="finish-photo is-empty">{empty}</span>;

  return (
    // Catalog files try jpg, then png, then webp. The name is already in the button label.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="finish-photo"
      src={src}
      alt=""
      onError={() => {
        const match = src.match(/^(.*)\.(jpe?g|png|webp)$/i);
        const stem = match ? match[1] : src;
        const current = (match?.[2] ?? "").toLowerCase().replace("jpeg", "jpg");
        const order = ["jpg", "png", "webp"];
        const next = order[order.indexOf(current) + 1];
        setSrc(next ? `${stem}.${next}` : null);
      }}
    />
  );
}

function dimensions(ref: FinishRef) {
  const parts = [ref.alto, ref.ancho, ref.grosor].filter(Boolean);
  return parts.length ? `${parts.join(" × ")} mm` : "";
}

export function FinishBoard({ options }: { options: FinishOption[] }) {
  const text = copy(localeFromPath(usePathname()).locale).shared;
  const [open, setOpen] = useState<string | null>(null);
  const [active, setActive] = useState<{ option: string; level: string; ref: FinishRef } | null>(null);
  if (!options.length) return null;

  const tipos = [...new Set(options.map((option) => option.tipo))];

  return (
    <div className="finish-board">
      {tipos.map((tipo) => (
        <section key={tipo}>
          <p className="finish-tipo">{tipo}</p>
          {options
            .filter((option) => option.tipo === tipo)
            .map((option) => {
              const id = `${tipo}-${option.name}`;
              const count = option.levels.reduce((total, level) => total + level.refs.length, 0);
              const isOpen = open === id;
              return (
                <article key={option.name} className={isOpen ? "finish-row is-open" : "finish-row"}>
                  <button
                    type="button"
                    className="finish-head"
                    aria-expanded={isOpen}
                    onClick={() => setOpen(isOpen ? null : id)}
                  >
                    <span className="finish-name">{option.name}</span>
                    <span className="finish-pills">
                      {option.levels.map((level) => (
                        <span key={level.level} className={level.level === "0" ? "finish-pill is-quote" : "finish-pill"}>
                          {level.level === "0" ? text.quote : level.label}
                        </span>
                      ))}
                    </span>
                    <span className="finish-count">
                      {count} {count === 1 ? text.ref : text.refs}
                    </span>
                    <svg className="finish-chev" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                  <div className="finish-panel" inert={isOpen ? undefined : true}>
                    <div className="finish-panel-inner">
                      {option.levels.map((level) => (
                        <div key={level.level} className="finish-grid">
                          {level.refs.map((ref, index) => (
                            <button
                              key={ref.code}
                              type="button"
                              className="finish-swatch"
                              style={{ animationDelay: `${Math.min(index, 12) * 35}ms` }}
                              onClick={() =>
                                setActive({
                                  option: option.name,
                                  level: level.level === "0" ? text.quote : level.label,
                                  ref,
                                })
                              }
                            >
                              <FinishImage image={ref.image} />
                              <span className="finish-meta">
                                <strong>
                                  {ref.code}. {ref.name}
                                </strong>
                                {dimensions(ref) ? <em>{dimensions(ref)}</em> : null}
                              </span>
                            </button>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
        </section>
      ))}
      {active ? (
        <div className="finish-modal" role="presentation">
          <button type="button" className="finish-modal-backdrop" aria-label={text.closeSheet} onClick={() => setActive(null)} />
          <div className="finish-modal-card" role="dialog" aria-modal="true" aria-label={`${active.ref.code} ${active.ref.name}`}>
            <button type="button" className="finish-modal-close" onClick={() => setActive(null)}>
              {text.close}
            </button>
            <FinishImage image={active.ref.image} />
            <div className="finish-modal-copy">
              <p className="eyebrow">
                {active.option} · {active.level}
              </p>
              <p className="finish-modal-title">
                {active.ref.code}. {active.ref.name}
              </p>
              {dimensions(active.ref) ? <p>{text.format}: {dimensions(active.ref)}</p> : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
