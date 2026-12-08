"use client";

import Image from "next/image";
import { useRef, useState } from "react";

// Photo box. The .gallery box is a fixed 390px tall (281px on short phones) in CSS,
// so the main photo fills space that is already held: it can arrive late and move nothing.
export default function Gallery({ count }: { count: number }) {
  const slides = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);

  const go = (i: number) => {
    const el = slides.current;
    if (!el) return;
    const n = Math.max(0, Math.min(count - 1, i));
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  };

  return (
    <section className="gallery" aria-label="Photos">
      <div
        className="slides"
        ref={slides}
        tabIndex={0}
        aria-label="Photos, use left and right arrow keys"
        onScroll={(e) => setCurrent(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") { e.preventDefault(); go(current + 1); }
          if (e.key === "ArrowLeft") { e.preventDefault(); go(current - 1); }
        }}
      >
        {Array.from({ length: count }, (_, i) =>
          i === 0 ? (
            <button key={i} type="button" className="slide main" aria-label={`Photo 1 of ${count}, open full screen`}>
              <Image
                data-testid="main-photo"
                src="/pegasus-43-main.svg"
                alt="Drawing of a black running shoe with a white sole and volt-yellow accents"
                fill
                priority
                unoptimized
                sizes="100vw"
                style={{ objectFit: "contain", padding: "0 11%" }}
              />
              <span>Main photo to come</span>
            </button>
          ) : (
            <button key={i} type="button" className="slide" aria-label={`Photo ${i + 1} of ${count}, open full screen`}>
              <span>Photo {i + 1} of {count}</span>
            </button>
          ),
        )}
      </div>
      <div className="dots">
        {Array.from({ length: count }, (_, i) => (
          <button key={i} type="button" className="dot" aria-label={`Show photo ${i + 1}`} aria-current={i === current} onClick={() => go(i)} />
        ))}
      </div>
    </section>
  );
}
