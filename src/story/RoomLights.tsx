"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { DEFAULT_DIM, ObjectPart, RoomDim, roomLightsOf } from "./content";

const W = 390;
const H = 330;

/**
 * The rest of the room when `share` (0..1) of its objects are back: it gets only
 * a little lighter on the way (so a grey object still looks clearly grey next
 * to a lit one), and fully normal once every object is back.
 */
function dimAt(dim: RoomDim, share: number): RoomDim {
  const k = share >= 1 ? 1 : share * 0.4;
  return { grayscale: dim.grayscale * (1 - k), brightness: dim.brightness + (1 - dim.brightness) * k };
}
const filterOf = (d: RoomDim) => `grayscale(${d.grayscale.toFixed(3)}) brightness(${d.brightness.toFixed(3)})`;

/** A mask that covers the whole room except the given parts (transparent holes). */
function maskWithHoles(parts: ObjectPart[]): string {
  const holes = parts
    .map((p) =>
      p.round
        ? `<ellipse cx="${p.x + p.w / 2}" cy="${p.y + p.h / 2}" rx="${p.w / 2}" ry="${p.h / 2}"/>`
        : `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}"/>`
    )
    .join("");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<defs><mask id="m"><rect width="${W}" height="${H}" fill="white"/><g fill="black">${holes}</g></mask></defs>` +
    `<rect width="${W}" height="${H}" fill="black" mask="url(#m)"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/**
 * Light layer over the room art (src/content/rooms/room-lights.json).
 * No glow: the room starts grey and dark (a backdrop filter over the picture),
 * and each object — window, lamp, monitor… — becomes its normal colourful self
 * when its own moment (`beat`) plays, in any order. The rest of the room gets
 * a little less grey with every object that is back; with all of them it is normal.
 * Only one background picture — the dimming is a layer.
 */
export function RoomLights({ room, beats, fresh }: { room: number; beats: readonly string[]; fresh?: string | null }) {
  const reduce = useReducedMotion();
  const def = roomLightsOf(room);
  if (!def || !def.objects.length) return null;

  const dim = def.dim ?? DEFAULT_DIM;
  const lit = def.objects.filter((o) => beats.includes(o.beat));
  // the object whose moment is playing right now melts from grey to normal
  const coming = reduce ? [] : lit.filter((o) => o.beat === fresh);
  const share = lit.length / def.objects.length;
  if (share >= 1 && !coming.length) return null;

  const base = filterOf(dimAt(dim, share));
  // what the coming object looked like a moment ago: the room before it came back
  const before = filterOf(dimAt(dim, (lit.length - coming.length) / def.objects.length));
  const mask = maskWithHoles(lit.flatMap((o) => o.parts));

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div
        className="absolute inset-0"
        style={{
          backdropFilter: base,
          WebkitBackdropFilter: base,
          maskImage: mask,
          WebkitMaskImage: mask,
          transition: "backdrop-filter 1.4s ease-in-out, -webkit-backdrop-filter 1.4s ease-in-out",
        }}
      />
      {coming.flatMap((o) =>
        o.parts.map((p, i) => (
          // the object's own grey cover fades away (opacity on each piece: a parent
          // with opacity would cut the backdrop filter off)
          <motion.div
            key={`${o.id}-${i}`}
            className="absolute"
            style={{
              left: p.x,
              top: p.y,
              width: p.w,
              height: p.h,
              borderRadius: p.round ? "50%" : 0,
              backdropFilter: before,
              WebkitBackdropFilter: before,
            }}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: "easeInOut", delay: 0.2 }}
          />
        ))
      )}
    </div>
  );
}
