"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { saveOrderAction } from "@/app/admin/content-actions";
import { useRole } from "@/components/admin/access";
import type { SortableKind } from "@/lib/cms/content";

export type OrderRow = {
  id: string;
  href: string;
  title: string;
  status: string;
  meta?: string;
  publicHref?: string;
};

export function OrderList({
  kind,
  rows: initialRows,
  emptyLabel,
}: {
  kind: SortableKind;
  rows: OrderRow[];
  emptyLabel: string;
}) {
  const canEdit = useRole() !== "viewer";
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const filtering = query.trim().length > 0;
  const visible = filtering
    ? rows.filter((row) => `${row.title} ${row.meta ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()))
    : rows;

  function commit(next: OrderRow[]) {
    setRows(next);
    setDirty(true);
    setSaved(false);
    setError("");
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    commit(next);
  }

  function reorder(fromId: string, toId: string) {
    if (fromId === toId) return;
    const from = rows.findIndex((row) => row.id === fromId);
    const to = rows.findIndex((row) => row.id === toId);
    if (from < 0 || to < 0) return;
    const next = [...rows];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    commit(next);
  }

  function sortAlpha() {
    commit([...rows].sort((a, b) => a.title.localeCompare(b.title, "es")));
  }

  function persist() {
    startTransition(async () => {
      const result = await saveOrderAction(kind, rows.map((row) => row.id));
      if (result?.ok === false) {
        setError(result.error);
        setSaved(false);
        return;
      }
      setDirty(false);
      setSaved(true);
      setError("");
    });
  }

  if (!rows.length) return <p>{emptyLabel}</p>;

  return (
    <div className="cms-order">
      <div className="cms-order-tools">
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar"
          aria-label="Buscar en la lista"
        />
        {canEdit ? (
          <>
            <button type="button" className="button" onClick={sortAlpha}>
              Ordenar de la A a la Z
            </button>
            <button type="button" className="button button-fill" onClick={persist} disabled={!dirty || pending}>
              {pending ? "Guardando…" : "Guardar orden"}
            </button>
          </>
        ) : null}
      </div>
      {canEdit ? (
        <p className="cms-muted">
          {filtering
            ? "Borra la búsqueda para mover filas."
            : "Arrastra una fila, o usa Subir y Bajar. Lo de arriba se ve primero en el sitio."}
        </p>
      ) : null}
      {saved ? <p className="form-note">Listo. El orden se guardó y ya se ve en el sitio.</p> : null}
      {error ? <p className="form-note">{error}</p> : null}
      {!visible.length ? (
        <p>Nada coincide con esa búsqueda.</p>
      ) : (
        <ul className="cms-order-list">
          {visible.map((row) => {
            const index = rows.findIndex((item) => item.id === row.id);
            return (
              <li
                key={row.id}
                className={dragging === row.id ? "is-dragging" : undefined}
                onDragOver={(event) => {
                  if (!canEdit || filtering || !dragging) return;
                  event.preventDefault();
                  reorder(dragging, row.id);
                }}
              >
                {canEdit ? (
                  <button
                    type="button"
                    className="cms-grip"
                    draggable={!filtering}
                    aria-label={`Arrastrar ${row.title}`}
                    disabled={filtering}
                    onDragStart={() => setDragging(row.id)}
                    onDragEnd={() => setDragging(null)}
                  >
                    <GripIcon />
                  </button>
                ) : null}
                <div>
                  <Link href={row.href}>{row.title}</Link>
                  {row.meta ? <span>{row.meta}</span> : null}
                </div>
                <em>{row.status}</em>
                {row.publicHref ? (
                  <a className="button" href={row.publicHref} target="_blank" rel="noopener noreferrer">
                    Ver
                  </a>
                ) : null}
                {canEdit ? (
                  <div className="cms-order-move">
                    <button type="button" disabled={filtering || index === 0} onClick={() => move(index, -1)}>
                      Subir
                    </button>
                    <button type="button" disabled={filtering || index === rows.length - 1} onClick={() => move(index, 1)}>
                      Bajar
                    </button>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function GripIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" fill="currentColor">
      <circle cx="4" cy="3" r="1.2" />
      <circle cx="10" cy="3" r="1.2" />
      <circle cx="4" cy="7" r="1.2" />
      <circle cx="10" cy="7" r="1.2" />
      <circle cx="4" cy="11" r="1.2" />
      <circle cx="10" cy="11" r="1.2" />
    </svg>
  );
}
