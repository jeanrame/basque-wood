export const navigation = [
  { href: "/", label: "Inicio" },
  { href: "/filosofia", label: "Filosofía" },
  { href: "/colecciones", label: "Familias" },
  { href: "/archivo", label: "Proyectos" },
  { href: "/contacto", label: "Contacto" },
] as const;

export function publicNavigation(flags: { projects: boolean; philosophy: boolean }) {
  return navigation.filter((item) => {
    if (item.href === "/archivo") return flags.projects;
    if (item.href === "/filosofia") return flags.philosophy;
    return true;
  });
}

export function isCurrentPath(href: string, pathname: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
