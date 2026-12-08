"use client";

import { useRef, useState } from "react";

export type Size = {
  sku: string;
  men: string;
  women: string;
  qty: number;
  status: "in_stock" | "low_stock" | "sold_out";
};

// The 26 buttons are rendered on the server (this component is prerendered), so they are in the
// first HTML. Live stock may only change a button's class and label, never add or remove one.
export default function SizePicker({ sizes, price, launchISO }: { sizes: Size[]; price: string; launchISO: string }) {
  const [picked, setPicked] = useState<Size | null>(null);
  const section = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);

  const status = !picked
    ? "Men's size on top, women's below."
    : picked.status === "sold_out"
      ? `M ${picked.men} / W ${picked.women} is sold out.`
      : picked.status === "low_stock"
        ? `Only ${picked.qty} left in M ${picked.men} / W ${picked.women}.`
        : `M ${picked.men} / W ${picked.women} is in stock.`;

  const cta = !picked
    ? "Select a size"
    : picked.status === "sold_out"
      ? "Notify me when it's back"
      : new Date() < new Date(launchISO)
        ? "Notify me at launch"
        : `Add to Bag · ${price}`;

  return (
    <>
      <section className="sizes" id="sizes" ref={section} aria-labelledby="sizes-title">
        <div className="sizes-head">
          <h2 id="sizes-title">Select size</h2>
          <a className="guide" href="#size-guide" data-sheet="Size guide">Size guide</a>
        </div>
        <div className="grid" ref={grid} data-testid="size-grid" role="group" aria-labelledby="sizes-title">
          {sizes.map((s) => {
            const out = s.status === "sold_out";
            const low = s.status === "low_stock";
            return (
              <button
                key={s.sku}
                type="button"
                data-testid={out ? "size-button-sold-out" : "size-button"}
                className={"sz" + (out ? " out" : low ? " low" : "")}
                aria-pressed={picked?.sku === s.sku}
                // Sold out stays focusable and tappable (it offers "Notify me"): aria-disabled, never disabled.
                aria-disabled={out || undefined}
                aria-label={`Men's ${s.men}, women's ${s.women}` + (out ? ", sold out" : low ? `, only ${s.qty} left` : "")}
                onClick={() => setPicked(s)}
              >
                M {s.men}
                <small>W {s.women}</small>
              </button>
            );
          })}
        </div>
        <div className={"status" + (picked?.status === "low_stock" ? " warn" : "")} aria-live="polite">{status}</div>
      </section>

      <div className="buybar">
        <button
          className="cta"
          type="button"
          onClick={() => {
            if (picked) return;
            section.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            grid.current?.querySelector<HTMLButtonElement>(".sz:not(.out)")?.focus({ preventScroll: true });
          }}
        >
          {cta}
        </button>
      </div>
    </>
  );
}
