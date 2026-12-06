"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Container } from "@/components/shared/container";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { label: "Home", href: "/" },
  { label: "About School", href: "/about" },
  { label: "Learning Pillars", href: "/learning" },
  { label: "Student Life", href: "/student-life" },
  { label: "Resources", href: "/resources" },
  { label: "Contact", href: "/contact" },
];

export function PublicNavbar() {
  const pathname = usePathname();
  return <SchoolNavigation key={pathname} pathname={pathname} />;
}

function SchoolNavigation({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const navLinks = links.map(({ label, href }) => (
    <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
      onClick={() => setOpen(false)}
      className={cn("rounded px-2 py-2 text-sm font-medium text-navy hover:text-terracotta-dark",
        pathname === href && "font-semibold text-terracotta-dark underline decoration-2 underline-offset-4")}>
      {label}
    </Link>
  ));
  return (
    <header className="sticky top-0 z-40 border-b border-school-border bg-warm-cream"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}>
      <Container>
        <div className="flex min-h-18 items-center justify-between gap-2 py-2">
          <Link href="/" className="flex min-w-0 items-center gap-2 rounded-xl sm:gap-3">
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-xl bg-navy font-bold text-white sm:size-11">SS</span>
            <span className="flex flex-col"><strong className="text-base text-navy sm:text-lg">SadanLearn</strong>
              <span className="hidden text-[11px] text-muted-text sm:block">Sanjoe Sadan Convent School</span></span>
          </Link>
          <nav aria-label="Public navigation" className="hidden items-center gap-1 lg:flex xl:gap-3">{navLinks}</nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className={buttonStyles({ size: "sm" })}>Enter SadanLearn</Link>
            <button ref={trigger} type="button" onClick={() => setOpen(!open)} aria-expanded={open}
              aria-controls="school-menu" aria-label={open ? "Close menu" : "Open menu"}
              className="grid size-10 place-items-center rounded-xl border border-school-border text-navy lg:hidden">
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </Container>
      <nav id="school-menu" aria-label="Mobile navigation" hidden={!open}
        className="max-h-[65vh] overflow-y-auto border-t border-school-border px-4 py-2 lg:hidden">
        <div className="flex flex-col">{navLinks}</div>
      </nav>
    </header>
  );
}
