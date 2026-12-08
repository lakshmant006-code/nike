"use client";

import { useEffect, useRef, useState } from "react";

// One bottom sheet for every [data-sheet] trigger: tech details, size guide, write a review.
// Copy for these is still needed from the product team.
export default function SheetHost() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState("");

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-sheet]");
      if (!el) return;
      e.preventDefault();
      setTitle(el.dataset.sheet ?? "");
      dialog.current?.showModal();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return (
    <dialog className="sheet" ref={dialog}>
      <div className="sheet-head">
        <h3>{title}</h3>
        <button className="icon" type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
      <p>Content to come.</p>
    </dialog>
  );
}
