import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent, PointerEvent as ReactPointerEvent } from "react";
import { useScrollLock } from "../hooks/useScrollLock";
import { ArrowRight, Close } from "./Icons";

const MIN = 1;
const MAX = 8;
const STEP = 1.5;

/**
 * Zoom and pan, plus the sizes they were bounded against (the fitted image and
 * the stage, measured in event handlers) so the minimap can render from state.
 */
type View = { scale: number; x: number; y: number; iw: number; ih: number; sw: number; sh: number };
const FIT: View = { scale: 1, x: 0, y: 0, iw: 0, ih: 0, sw: 0, sh: 0 };

type ImageZoomProps = {
  images: string[];
  name: string;
  /** Index to show; null closes the viewer. */
  index: number | null;
  onIndex: (index: number) => void;
  onClose: () => void;
};

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

/**
 * Full-screen screenshot viewer. Wheel, pinch, the +/− buttons or the keys
 * zoom (around the pointer); drag pans; double-click toggles between fit and
 * 2.5×. A minimap shows which part of the image is in view.
 *
 * A native <dialog> opened with showModal(): focus is trapped, the page behind
 * is inert and Escape closes it.
 */
const ImageZoom = ({ images, name, index, onIndex, onClose }: ImageZoomProps) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [view, setView] = useState<View>(FIT);
  // Handlers read the latest view without re-subscribing on every change.
  const viewRef = useRef(view);
  useLayoutEffect(() => {
    viewRef.current = view;
  }, [view]);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ dist: number; scale: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [shown, setShown] = useState(index);

  const open = index !== null;
  const count = images.length;
  const current = open ? clamp(index, 0, count - 1) : 0;

  // A different image starts fitted.
  if (shown !== index) {
    setShown(index);
    setView(FIT);
  }

  useScrollLock(open);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  /** Keep the image covering the stage on any side where it's larger than it. */
  const bound = useCallback((v: View): View => {
    const stage = stageRef.current;
    const img = imgRef.current;
    if (!stage || !img) return v;
    const scale = clamp(v.scale, MIN, MAX);
    const iw = img.offsetWidth;
    const ih = img.offsetHeight;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    const maxX = Math.max(0, (iw * scale - sw) / 2);
    const maxY = Math.max(0, (ih * scale - sh) / 2);
    return { scale, x: clamp(v.x, -maxX, maxX), y: clamp(v.y, -maxY, maxY), iw, ih, sw, sh };
  }, []);

  /** Zoom to `scale`, keeping the image point under (px, py) — stage coords — still. */
  const zoomAt = useCallback(
    (scale: number, px?: number, py?: number) => {
      const stage = stageRef.current;
      if (!stage) return;
      const v = viewRef.current;
      const next = clamp(scale, MIN, MAX);
      const cx = (px ?? stage.clientWidth / 2) - stage.clientWidth / 2;
      const cy = (py ?? stage.clientHeight / 2) - stage.clientHeight / 2;
      const k = next / v.scale;
      setView(bound({ ...v, scale: next, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k }));
    },
    [bound]
  );

  // React registers wheel listeners as passive, so preventDefault needs a native one.
  useEffect(() => {
    const stage = stageRef.current;
    if (!open || !stage) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = stage.getBoundingClientRect();
      // One mouse-wheel notch (~100px) ≈ ×1.2; trackpads send many small deltas.
      const delta = clamp(e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY, -100, 100);
      zoomAt(viewRef.current.scale * Math.exp(-delta * 0.0018), e.clientX - r.left, e.clientY - r.top);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [open, zoomAt]);

  // Re-fit the pan limits when the window changes size.
  useEffect(() => {
    if (!open) return;
    const onResize = () => setView((v) => bound(v));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, bound]);

  const go = (i: number) => onIndex((i + count) % count);

  const local = (e: { clientX: number; clientY: number }) => {
    const r = stageRef.current?.getBoundingClientRect();
    return { x: e.clientX - (r?.left ?? 0), y: e.clientY - (r?.top ?? 0) };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    pointers.current.set(e.pointerId, local(e));
    e.currentTarget.setPointerCapture(e.pointerId);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      gesture.current = { dist: Math.hypot(a!.x - b!.x, a!.y - b!.y), scale: viewRef.current.scale };
    }
    setDragging(true);
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const now = local(e);
    pointers.current.set(e.pointerId, now);

    if (pointers.current.size === 2 && gesture.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a!.x - b!.x, a!.y - b!.y);
      zoomAt(gesture.current.scale * (dist / gesture.current.dist), (a!.x + b!.x) / 2, (a!.y + b!.y) / 2);
      return;
    }
    const v = viewRef.current;
    if (v.scale > 1) setView(bound({ ...v, x: v.x + now.x - prev.x, y: v.y + now.y - prev.y }));
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = pointers.current.get(e.pointerId);
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) gesture.current = null;
    if (pointers.current.size === 0) setDragging(false);
    // A fitted image swipes between screenshots on touch.
    if (start && e.pointerType === "touch" && viewRef.current.scale === 1 && count > 1) {
      const dx = local(e).x - start.x;
      if (Math.abs(dx) > 60) go(current + (dx < 0 ? 1 : -1));
    }
  };

  const onDoubleClick = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const p = local(e);
    if (viewRef.current.scale > 1) setView(FIT);
    else zoomAt(2.5, p.x, p.y);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDialogElement>) => {
    const v = viewRef.current;
    const pan = 80;
    switch (e.key) {
      case "+":
      case "=":
        zoomAt(v.scale * STEP);
        break;
      case "-":
      case "_":
        zoomAt(v.scale / STEP);
        break;
      case "0":
        setView(FIT);
        break;
      case "ArrowLeft":
      case "ArrowRight": {
        const dir = e.key === "ArrowRight" ? 1 : -1;
        if (v.scale > 1) setView(bound({ ...v, x: v.x - dir * pan }));
        else if (count > 1) go(current + dir);
        break;
      }
      case "ArrowUp":
      case "ArrowDown":
        if (v.scale > 1) setView(bound({ ...v, y: v.y + (e.key === "ArrowUp" ? pan : -pan) }));
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  // Minimap: the part of the image inside the stage, as fractions of the image.
  const minimap = (() => {
    if (view.scale <= 1 || !view.iw || !view.sw) return null;
    const w = view.iw * view.scale;
    const h = view.ih * view.scale;
    const W = view.sw;
    const H = view.sh;
    const left = clamp((w / 2 - W / 2 - view.x) / w, 0, 1);
    const top = clamp((h / 2 - H / 2 - view.y) / h, 0, 1);
    return {
      left: `${left * 100}%`,
      top: `${top * 100}%`,
      width: `${Math.min(1 - left, W / w) * 100}%`,
      height: `${Math.min(1 - top, H / h) * 100}%`,
    };
  })();

  const src = images[current];

  return (
    <dialog
      ref={dialogRef}
      className="iz"
      aria-label={`${name} screenshots`}
      onClose={onClose}
      onKeyDown={onKeyDown}
    >
      {open && src && (
        <>
          <div className="iz-bar">
            <p className="iz-title mono">
              {name}
              {count > 1 && <span> · {current + 1} / {count}</span>}
            </p>
            <div className="iz-zoom" role="group" aria-label="Zoom">
              <button type="button" onClick={() => zoomAt(view.scale / STEP)} disabled={view.scale <= MIN} aria-label="Zoom out">
                −
              </button>
              <button type="button" className="iz-level mono" onClick={() => setView(FIT)} aria-label="Reset zoom">
                {Math.round(view.scale * 100)}%
              </button>
              <button type="button" onClick={() => zoomAt(view.scale * STEP)} disabled={view.scale >= MAX} aria-label="Zoom in">
                +
              </button>
            </div>
            <button type="button" className="iz-close" onClick={onClose} aria-label="Close viewer">
              <Close />
            </button>
          </div>

          <div
            ref={stageRef}
            className={`iz-stage${view.scale > 1 ? " is-zoomed" : ""}${dragging ? " is-dragging" : ""}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onDoubleClick={onDoubleClick}
          >
            <img
              ref={imgRef}
              key={src}
              src={src}
              alt={count > 1 ? `${name}: screenshot ${current + 1} of ${count}` : `${name}: screenshot`}
              draggable={false}
              style={{ transform: `translate3d(${view.x}px, ${view.y}px, 0) scale(${view.scale})` }}
            />

            {count > 1 && (
              <>
                <button type="button" className="iz-nav iz-prev" onClick={() => go(current - 1)} aria-label="Previous screenshot">
                  <ArrowRight />
                </button>
                <button type="button" className="iz-nav iz-next" onClick={() => go(current + 1)} aria-label="Next screenshot">
                  <ArrowRight />
                </button>
              </>
            )}

            {minimap && (
              <div className="iz-map" aria-hidden="true">
                <img src={src} alt="" />
                <i style={minimap} />
              </div>
            )}

            <p className="iz-hint mono" aria-hidden="true">
              Scroll or pinch to zoom · drag to pan · double-click to reset · Esc to close
            </p>
          </div>

          {count > 1 && (
            <div className="iz-strip" role="group" aria-label="Screenshots">
              {images.map((s, i) => (
                <button
                  key={s}
                  type="button"
                  className={i === current ? "is-active" : undefined}
                  onClick={() => onIndex(i)}
                  aria-label={`Show screenshot ${i + 1}`}
                  aria-current={i === current ? "true" : undefined}
                >
                  <img src={s} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </dialog>
  );
};

export default ImageZoom;
