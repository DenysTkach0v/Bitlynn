"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { clearFrame, composite, createFrame, createFx } from "@/lib/pixelfx/core/index.js";
import * as collectBurst from "@/lib/pixelfx/fx/pickups/collect-burst.js";
import * as confetti from "@/lib/pixelfx/fx/ui/confetti.js";

/**
 * ─────────────────────────────────────────────────────────────────────────
 *  PIXELFX — піксельні ефекти з бібліотеки pixelfx (src/lib/pixelfx, MIT).
 *  Ефект малюється кодом у маленький canvas і збільшується цілим масштабом,
 *  тож пікселі лишаються чіткими. Один показ = один <PixelFx>, він сам
 *  зникає, коли ефект скінчився. З «зменшеним рухом» нічого не показує.
 * ─────────────────────────────────────────────────────────────────────────
 */

interface FxModule {
  meta: { size: number[]; origin: number[]; duration: number; loop: boolean };
}

export const FX = {
  /** спалах, кільце й іскри — момент «вірно» або «спіймав» */
  collect: collectBurst as unknown as FxModule,
  /** дві хлопавки й конфеті — свято на екрані результату */
  confetti: confetti as unknown as FxModule,
} as const;

export type FxName = keyof typeof FX;

/** Палітри Bitlynn: від темного до найсвітлішого кроку. */
export const FX_PALETTES = {
  /** зелений «Вірно!» (C.success) */
  right: ["#06201a", "#0a3a2c", "#0f5c44", "#16855f", "#22b882", "#3DF5A7", "#a8ffd8", "#ffffff"],
  /** золото бітів (C.bits) */
  bits: ["#1e1206", "#4a2c08", "#86520c", "#c48412", "#f0b424", "#FFD86B", "#fff6c4", "#ffffff"],
  /** конфеті: зябра, «майже», біти, успіх, XP, медуза, хвиля */
  party: ["#E0457B", "#FFB86B", "#FFD86B", "#3DF5A7", "#6FE3FF", "#7C7BFF", "#4FD1C5"],
} as const;

export function PixelFx({
  fx,
  palette,
  seed,
  x = "50%",
  y = "50%",
  scale = 2,
  onDone,
}: {
  fx: FxName;
  palette?: readonly string[];
  seed?: number;
  /** де стоїть «ніжка» ефекту (його origin) у батьківському блоці з position: relative */
  x?: string | number;
  y?: string | number;
  /** скільки екранних пікселів в одному пікселі ефекту */
  scale?: number;
  onDone?: () => void;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLCanvasElement>(null);
  const [over, setOver] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;
  const mod = FX[fx];
  const [w, h] = mod.meta.size;
  const [ox, oy] = mod.meta.origin;

  useEffect(() => {
    if (reduce) {
      done.current?.();
      return;
    }
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const frame = createFrame(w, h);
    const img = new ImageData(w, h);
    const opts: Record<string, unknown> = { x: ox, y: oy };
    if (palette) opts.palette = [...palette];
    if (seed !== undefined) opts.seed = seed;
    const inst = createFx(mod, opts);
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      inst.update(dt);
      clearFrame(frame);
      inst.draw(frame);
      composite(frame, img.data, null);
      ctx.putImageData(img, 0, 0);
      if (inst.done()) {
        setOver(true);
        done.current?.();
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
    // one effect per mount: a new burst is a new key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  if (reduce || over) return null;
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      width={w}
      height={h}
      className="pointer-events-none absolute z-50"
      style={{
        left: x,
        top: y,
        width: w * scale,
        height: h * scale,
        transform: `translate(${-ox * scale}px, ${-oy * scale}px)`,
        imageRendering: "pixelated",
      }}
    />
  );
}
