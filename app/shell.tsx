"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as D from "@radix-ui/react-dialog";
import { useState } from "react";
import { motion, useScroll } from "motion/react";
export const chapters =
  "sequence ratio geometry nature angle pascal proofs periods representation growth sequences algorithms mysteries".split(
    " ",
  );
const routes = ["Home", "Explore", "Playground", "Algorithms", "Learn"];
const path = (r: string) => (r === "Home" ? "/" : "/" + r.toLowerCase() + "/");
function Logo() {
  return (
    <Link href="/" className="logo">
      Fibonacci<span>.</span>
    </Link>
  );
}
export function Header() {
  const [open, set] = useState(false),
    url = usePathname(),
    { scrollYProgress } = useScroll();
  return (
    <header>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div>
        <Logo />
        <motion.i style={{ scaleX: scrollYProgress }} />
      </div>
      <D.Root open={open} onOpenChange={set}>
        <D.Trigger aria-label="Menu">
          <b />
        </D.Trigger>
        <D.Portal>
          <D.Overlay className="veil" />
          <D.Content className="menu">
            <D.Title>Fibonacci.</D.Title>
            <D.Close aria-label="Close">×</D.Close>
            <nav onClick={() => set(false)}>
              {routes.map((r) => (
                <Link
                  key={r}
                  aria-current={
                    url.replace(/\/$/, "") === path(r).slice(0, -1)
                      ? "page"
                      : undefined
                  }
                  href={path(r)}
                >
                  {r}
                </Link>
              ))}
              <hr />
              {chapters.map((c, i) => (
                <Link key={c} href={"/#" + c}>
                  {String(i + 1).padStart(2, "0")} / {c}
                </Link>
              ))}
            </nav>
          </D.Content>
        </D.Portal>
      </D.Root>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="dark">
      <div className="wrap grid gap-8 sm:grid-cols-4">
        <Logo />
        <div>
          <small>Discover</small>
          {routes.slice(1).map((r) => (
            <Link key={r} href={path(r)}>
              {r}
            </Link>
          ))}
        </div>
        <div>
          <small>Resources</small>
          <Link href="/learn/#references">References & credits</Link>
          <a href="#top">Back to top ↑</a>
        </div>
        <div>
          <small>Project</small>
          <button
            onClick={() =>
              navigator.clipboard
                .writeText(location.href)
                .then(() => alert("Link copied"))
            }
          >
            Share page
          </button>
        </div>
      </div>
      <div className="band" />
    </footer>
  );
}
