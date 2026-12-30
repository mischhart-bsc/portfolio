"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { batlowCss, batlowGradient, INK_SWITCH } from "@/lib/batlow";
import { chapters } from "@/lib/chapters";

/**
 * The colour scale of the page doubles as its navigation: every chapter sits
 * at the position of its own background colour, and the needle shows where you are.
 */
export default function Header() {
  const home = usePathname() === "/";
  const header = useRef<HTMLElement>(null);
  const needle = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const el = header.current!;
    let frame = 0;
    function update() {
      frame = 0;
      const line = el.offsetHeight - 1;
      let t = home ? 0 : 1;
      if (home) {
        for (const section of document.querySelectorAll<HTMLElement>("[data-t]")) {
          const rect = section.getBoundingClientRect();
          if (rect.top <= line && rect.bottom > line) t = Number(section.dataset.t);
        }
      }
      el.style.setProperty("--ground", batlowCss(t));
      el.classList.toggle("dark", t < INK_SWITCH);
      if (needle.current) needle.current.style.left = `calc(28px + ${t} * (100% - 56px))`;
      setCurrent(chapters.reduce((best, c, i) => (c.t <= t + 0.03 ? i : best), 0));
    }
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", request, { passive: true });
    addEventListener("resize", request);
    addEventListener("groundchange", request);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", request);
      removeEventListener("resize", request);
      removeEventListener("groundchange", request);
    };
  }, [home]);

  return (
    <header ref={header} className={`site-header ${home ? "dark" : ""}`}>
      <Link href="/" className="site-name">
        Mischa Hartmann
      </Link>
      {home ? (
        <nav className="scale" aria-label="Chapters">
          <div className="scale-bar" style={{ background: batlowGradient }}>
            <span ref={needle} className="needle" />
          </div>
          <ol>
            {chapters.map((c, i) => (
              <li key={c.id} style={{ left: `${c.t * 100}%` }}>
                <a href={`#${c.id}`} aria-current={i === current ? "true" : undefined}>
                  {c.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : (
        <nav className="plain-nav" aria-label="Main">
          <Link href="/">Story</Link>
          <Link href="/#work">Work</Link>
          <Link href="/blog">Writing</Link>
        </nav>
      )}
    </header>
  );
}
