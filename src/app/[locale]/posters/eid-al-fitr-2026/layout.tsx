"use client";

import { useEffect, useRef } from "react";

export default function EidPosterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    document.body.style.overflow = "hidden";
    document.body.classList.add("poster-fullscreen");

    const header = document.querySelector("header");
    const floatingNav = document.querySelector('[class*="FloatingNav"]');
    const cursor = document.querySelector('[class*="CustomCursor"]');
    const smoothScroll = document.querySelector(".lenis");

    const elements = { header, floatingNav, cursor, smoothScroll };

    if (header) (header as HTMLElement).style.display = "none";
    if (floatingNav) (floatingNav as HTMLElement).style.display = "none";
    if (cursor) (cursor as HTMLElement).style.display = "none";
    if (smoothScroll) (smoothScroll as HTMLElement).style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
      document.body.classList.remove("poster-fullscreen");
      if (elements.header) (elements.header as HTMLElement).style.display = "";
      if (elements.floatingNav) (elements.floatingNav as HTMLElement).style.display = "";
      if (elements.cursor) (elements.cursor as HTMLElement).style.display = "";
      if (elements.smoothScroll) (elements.smoothScroll as HTMLElement).style.overflow = "";
    };
  }, []);

  return (
    <div className="eid-poster-wrapper fixed inset-0 z-[9999] bg-[#050505] overflow-hidden">
      {children}
    </div>
  );
}
