"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/admin/auth-actions";
import { roleLabel, type EditorRole } from "@/lib/cms/roles";

const groups = [
  {
    label: "",
    links: [{ href: "/admin", label: "Dashboard" }],
  },
  {
    label: "Contactos",
    links: [{ href: "/admin/leads", label: "Leads" }],
  },
  {
    label: "Contenido",
    links: [
      { href: "/admin/contenido", label: "Contenido" },
      { href: "/admin/filosofia", label: "Filosofía" },
      { href: "/admin/colecciones", label: "Familias" },
      { href: "/admin/modelos", label: "Modelos" },
      { href: "/admin/proyectos", label: "Proyectos" },
    ],
  },
  {
    label: "Catálogo",
    links: [{ href: "/admin/acabados", label: "Acabados" }],
  },
  {
    label: "Ajustes",
    links: [
      { href: "/admin/atelier", label: "Atelier" },
      { href: "/admin/seo", label: "SEO" },
      { href: "/admin/usuarios", label: "Usuarios", admin: true },
    ],
  },
];

function current(href: string, pathname: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function displayName(email: string) {
  const local = email.split("@")[0] ?? email;
  return local
    .replace(/[._-]+/g, " ")
    .replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
}

export function AdminNav({ email, role }: { email: string; role: EditorRole }) {
  const pathname = usePathname();

  return (
    <aside className="cms-nav">
      <div className="cms-nav-scroll">
        <Link href="/admin" className="cms-brand">
          <strong>Basque Wood</strong>
          <span>CMS</span>
        </Link>
        {groups.map((group) => (
          <div key={group.label || "home"} className="cms-group">
            {group.label ? <p>{group.label}</p> : null}
            {group.links
              .filter((link) => !("admin" in link && link.admin) || role === "admin")
              .map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={current(link.href, pathname) ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="cms-user">
        <strong>{displayName(email)}</strong>
        <span>{roleLabel(role)}</span>
        <form action={logout}>
          <button type="submit">Cerrar sesión</button>
        </form>
      </div>
    </aside>
  );
}
