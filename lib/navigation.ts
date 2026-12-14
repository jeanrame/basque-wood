export const navigation = [
  { href: "/", label: "Inicio" },
  { href: "/filosofia", label: "Filosofía" },
  { href: "/colecciones", label: "Familias" },
  { href: "/archivo", label: "Proyectos" },
  { href: "/contacto", label: "Contacto" },
] as const;

export function isCurrentPath(href: string, pathname: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
