export const navigation = [
  { href: "/", label: "Inicio" },
  { href: "/filosofia", label: "Filosofía" },
  { href: "/colecciones", label: "Colecciones" },
  { href: "/archivo", label: "Archivo" },
  { href: "/contacto", label: "Contacto" },
] as const;

export function isCurrentPath(href: string, pathname: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
