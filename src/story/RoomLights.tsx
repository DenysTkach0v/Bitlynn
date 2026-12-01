"use client";

import React from "react";
import { motion } from "framer-motion";
import { MAX_LIGHT, ROOM_LIGHTS } from "./content";

/**
 * Light layer over the room art (src/content/rooms/capsule-lights.json):
 * the room starts dark; each source is switched on by its own moment
 * (`beat`), so the lamp MIRA talks about is the one that lights up, in any
 * order. How dark the rest is follows the story's light counter.
 * Only one background picture — light is a layer.
 */
export function RoomLights({ room, light, beats }: { room: number; light: number; beats: readonly string[] }) {
  if (room !== ROOM_LIGHTS.room) return null;
  const lit = Math.max(0, Math.min(MAX_LIGHT, light));
  const { atZero, atFull } = ROOM_LIGHTS.darkness;
  const dark = atZero + (atFull - atZero) * (lit / Math.max(1, MAX_LIGHT));

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <motion.div className="absolute inset-0" style={{ background: "#05060A" }} animate={{ opacity: dark }} transition={{ duration: 1.2, ease: "easeOut" }} />
      {ROOM_LIGHTS.sources.filter((s) => beats.includes(s.beat)).map((s) => (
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
