"use client";

import React from "react";
import { motion } from "framer-motion";
import { DEFAULT_DARKNESS, roomLightsOf } from "./content";

/**
 * Light layer over the room art (src/content/rooms/room-lights.json):
 * every room starts dark; each source is switched on by its own moment
 * (`beat`), so the lamp MIRA talks about is the one that lights up, in any
 * order. The room gets lighter with each of ITS sources that is on.
 * Only one background picture — light is a layer.
 */
export function RoomLights({ room, beats }: { room: number; beats: readonly string[] }) {
  const def = roomLightsOf(room);
  if (!def) return null;
  const on = def.sources.filter((s) => beats.includes(s.beat));
  const { atZero, atFull } = def.darkness ?? DEFAULT_DARKNESS;
  const dark = atZero + (atFull - atZero) * (on.length / Math.max(1, def.sources.length));

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <motion.div className="absolute inset-0" style={{ background: "#05060A" }} animate={{ opacity: dark }} transition={{ duration: 1.2, ease: "easeOut" }} />
      {on.map((s) => (
        <motion.span
          key={s.id}
          className="absolute rounded-full"
          style={{
            left: s.x - s.r,
            top: s.y - s.r,
            width: s.r * 2,
            height: s.r * 2,
            background: `radial-gradient(circle, ${s.color} 0%, transparent 70%)`,
            mixBlendMode: "screen",
          }}
          // a new source flickers on like a real lamp
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: [0, 0.9, 0.35, 0.8], scale: 1 }}
          transition={{ duration: 1.1, ease: "easeOut", times: [0, 0.3, 0.45, 1] }}
        />
      ))}
    </div>
  );
}
