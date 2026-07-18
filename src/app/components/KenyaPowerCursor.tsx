import React, { useEffect } from "react";

/**
 * Kenya Power-like custom cursor:
 * - orange outer circle
 * - white inner dot
 * - only enabled for fine pointers (desktop)
 */
export default function KenyaPowerCursor() {
  useEffect(() => {
    const prefersFinePointer = window.matchMedia?.("(pointer: fine)");
    if (!prefersFinePointer || !prefersFinePointer.matches) return;

    const cursor = document.createElement("div");
    cursor.className = "kp-cursor";
    document.body.appendChild(cursor);

    let raf = 0;
    let latestX = 0;
    let latestY = 0;

    const move = (e: MouseEvent) => {
      latestX = e.clientX;
      latestY = e.clientY;
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        cursor.style.transform = `translate(${latestX}px, ${latestY}px) translate(-50%, -50%)`;
      });
    };

    const onOver = (e: Event) => {
      const el = e.target as HTMLElement | null;
      if (!el) return;
      const interactive = el.closest(
        "a, button, [role='button'], input, select, textarea, label, summary"
      );
      cursor.classList.toggle("is-active", Boolean(interactive));
    };

    const onOut = () => {
      cursor.classList.remove("is-active");
    };

    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mouseover", onOver);
    window.addEventListener("mouseout", onOut);

    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("mouseout", onOut);
      if (raf) cancelAnimationFrame(raf);
      cursor.remove();
    };
  }, []);

  return null;
}

