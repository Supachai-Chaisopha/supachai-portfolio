"use client";

import { useEffect, useState } from "react";

type MainNavProps = { links: { label: string; href: string }[] };

/** The menu. It highlights the section that is in the middle of the screen. */
export function MainNav({ links }: MainNavProps) {
  const [active, setActive] = useState("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const href = `#${entry.target.id}`;
          if (entry.isIntersecting) setActive(href);
          else setActive((current) => (current === href ? "" : current));
        }
      },
      // Only a thin line, a little above the middle of the screen, counts
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const { href } of links) {
      const section = document.querySelector(href);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [links]);

  return (
    <nav aria-label="Main">
      <ul className="flex flex-wrap justify-between gap-x-2 sm:justify-start sm:gap-x-8">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              aria-current={link.href === active ? "location" : undefined}
              className="rounded-sm inline-flex min-h-11 items-center border-b-2 border-transparent text-[13px] text-foreground transition-colors min-[360px]:text-sm hover:text-accent aria-[current]:border-accent aria-[current]:text-accent"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
