"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { isCurrentPath, navigation } from "@/lib/navigation";

export function SiteHeader({ catalog = false }: { catalog?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items =
    catalog && pathname.startsWith("/catalogo")
      ? [...navigation, { href: "/catalogo", label: "Catálogo Técnico" }]
      : navigation;

  return (
    <header className="site-header">
      <Link href="/" aria-label="Basque Wood, inicio" onClick={() => setOpen(false)}>
        <Image src="/images/logo.png" alt="Basque Wood" width={90} height={48} className="logo" priority />
      </Link>
      <button
        type="button"
        className="menu-button"
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen((value) => !value)}
      >
        Menú
      </button>
      <nav id="site-nav" className={open ? "nav is-open" : "nav"} aria-label="Principal">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isCurrentPath(item.href, pathname) ? "page" : undefined}
            onClick={() => setOpen(false)}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
