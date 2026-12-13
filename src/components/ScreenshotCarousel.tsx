import { useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import ImageZoom from "./ImageZoom";
import { ArrowRight } from "./Icons";

type ScreenshotCarouselProps = {
  images: string[];
  name: string;
  /** Screenshot to start on. */
  start?: number;
};

/** The zoom glyph on the stage's hint. */
const Expand = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </svg>
);

/**
 * A project's screenshots: one large, contained (never cropped) on a dotted
 * stage, with arrows, keys, swipe and thumbnails to move between them. Clicking
 * the image opens it full screen in ImageZoom.
 */
const ScreenshotCarousel = ({ images, name, start = 0 }: ScreenshotCarouselProps) => {
  const count = images.length;
  const [index, setIndex] = useState(Math.min(start, Math.max(count - 1, 0)));
  const [zoom, setZoom] = useState<number | null>(null);
  const swipe = useRef<number | null>(null);

  if (!count) return null;
  const current = Math.min(index, count - 1);
  const go = (i: number) => setIndex((i + count) % count);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (count < 2 || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    go(current + (e.key === "ArrowRight" ? 1 : -1));
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.pointerType === "touch") swipe.current = e.clientX;
  };
  const onPointerUp = (e: ReactPointerEvent) => {
    if (swipe.current === null) return;
    const dx = e.clientX - swipe.current;
    swipe.current = null;
    if (count > 1 && Math.abs(dx) > 50) go(current + (dx < 0 ? 1 : -1));
  };

  return (
    <div
      className="sc"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${name} screenshots`}
      onKeyDown={onKeyDown}
    >
      <div className="sc-stage" onPointerDown={onPointerDown} onPointerUp={onPointerUp}>
        <button
          type="button"
          className="sc-open"
          onClick={() => setZoom(current)}
          aria-label={`Zoom into screenshot ${current + 1} of ${count}`}
        >
          <img
            key={images[current]}
            src={images[current]}
            alt={count > 1 ? `${name}: screenshot ${current + 1} of ${count}` : `${name}: screenshot`}
            draggable={false}
          />
          <span className="sc-hint mono" aria-hidden="true">
            <Expand /> Click to zoom
          </span>
        </button>

        {count > 1 && (
          <>
            <button type="button" className="gallery-nav sc-nav sc-prev" onClick={() => go(current - 1)} aria-label="Previous screenshot">
              <ArrowRight />
            </button>
            <button type="button" className="gallery-nav sc-nav sc-next" onClick={() => go(current + 1)} aria-label="Next screenshot">
              <ArrowRight />
            </button>
            <span className="sc-count mono" aria-live="polite">
              {current + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="sc-thumbs" role="group" aria-label="Choose a screenshot">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              className={`sc-thumb${i === current ? " is-active" : ""}`}
              onClick={() => go(i)}
              aria-label={`Show screenshot ${i + 1}`}
              aria-current={i === current ? "true" : undefined}
            >
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      <ImageZoom
        images={images}
        name={name}
        index={zoom}
        onIndex={(i) => {
          setZoom(i);
          setIndex(i);
        }}
        onClose={() => setZoom(null)}
      />
    </div>
  );
};

export default ScreenshotCarousel;
