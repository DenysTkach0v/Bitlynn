"use client";

import React from "react";
import { C } from "@/components/arcade/tokens";
import { FONT_MONO } from "@/components/arcade/ui";
import type { MarkColor, Scheme as SchemeData, SchemeIcon, TreeNode } from "./lessonTypes";

/** Кольори підсвітки коду — однакові в усіх уроках. */
export const MARK: Record<MarkColor, string> = {
  tag: "#FF7AB6",
  attr: "#FFD86B",
  value: "#3DF5A7",
  text: "#ECEEF4",
  prop: "#6FE3FF",
  sel: "#C79BFF",
};

const codeBox: React.CSSProperties = {
  fontFamily: FONT_MONO,
  fontSize: 13,
  lineHeight: "20px",
  background: "#0A0B0F",
  border: `1px solid ${C.line}`,
  borderRadius: 12,
  padding: "10px 12px",
  whiteSpace: "pre",
  overflowX: "auto",
  color: "#C9CDDB",
};

/** Візуальна схема до картки теорії (або до питання). */
export function Scheme({ s }: { s: SchemeData }) {
  switch (s.kind) {
    case "code":
      return <CodeScheme lines={s.lines} marks={s.marks} />;
    case "preview":
      return <Preview code={s.code} html={s.html} css={s.css} height={s.height} />;
    case "flow":
      return <Flow steps={s.steps} />;
    case "tree":
      return (
        <div className="rounded-xl border p-3" style={{ borderColor: C.line, background: "#0A0B0F" }}>
          <Tree node={s.root} />
        </div>
      );
    case "box":
      return <BoxModel layers={s.layers} />;
    case "compare":
      return <Compare {...s} />;
    case "pairs":
      return <Pairs rows={s.rows} />;
    case "flex":
      return <FlexRows rows={s.rows} />;
    case "swatches":
      return <Swatches items={s.items} />;
    case "run":
      return <Run code={s.code} output={s.output} input={s.input} />;
    case "table":
      return <Table head={s.head} rows={s.rows} hi={s.hi} />;
  }
}

/* ───────── code → console ───────── */

function Run({ code, output, input }: { code: string[]; output: string[]; input?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div style={codeBox}>{code.join("\n")}</div>
      <span className="flex items-center gap-2 text-[12px]" style={{ fontFamily: FONT_MONO, color: C.muted }}>
        <Arrow down /> ПРОГРАМА НАДРУКУЄ
      </span>
      <div className="overflow-hidden rounded-xl border" style={{ borderColor: C.line }}>
        <div className="flex h-7 items-center px-3 text-[11px]" style={{ fontFamily: FONT_MONO, background: "#1C1E27", color: C.muted }}>
          консоль
        </div>
        <div style={{ ...codeBox, border: 0, borderRadius: 0, color: MARK.value, background: "#050608" }}>
          {output.map((l, i) => (
            <div key={i}>
              {l || " "}
              {input && i === output.length - 1 && <span style={{ color: MARK.attr }}>{input}</span>}
            </div>
          ))}
        </div>
      </div>
      {input && (
        <span className="text-[12px]" style={{ color: C.muted }}>
          <span style={{ color: MARK.attr, fontFamily: FONT_MONO }}>{input}</span> — це ввела людина
        </span>
      )}
    </div>
  );
}

/* ───────── table ───────── */

function Table({ head, rows, hi }: { head: string[]; rows: string[][]; hi?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border" style={{ borderColor: C.line }}>
      <table className="w-full border-collapse text-[14px]" style={{ fontFamily: FONT_MONO }}>
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} className="px-2 py-2 text-left text-[12px] font-semibold" style={{ background: "#1C1E27", color: C.muted }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => (
            <tr key={ri} style={{ background: ri === hi ? "var(--acc-soft)" : ri % 2 ? C.bg : C.card }}>
              {r.map((c, ci) => (
                <td
                  key={ci}
                  className="px-2 py-2"
                  style={{ color: c === "так" || c === "True" ? C.success : c === "ні" || c === "False" ? C.danger : C.text, borderTop: `1px solid ${C.line}` }}
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ───────── code with labelled parts ───────── */

export function CodeScheme({ lines, marks = [] }: { lines: string[]; marks?: { text: string; label: string; color: MarkColor }[] }) {
  // each mark is highlighted at its first occurrence only
  const used = new Set<number>();
  const byLength = marks.map((m, i) => ({ ...m, i })).sort((a, b) => b.text.length - a.text.length);

  const renderLine = (line: string, li: number) => {
    const out: React.ReactNode[] = [];
    let plain = "";
    let k = 0;
    while (k < line.length) {
      const m = byLength.find((mm) => !used.has(mm.i) && line.startsWith(mm.text, k));
      if (m) {
        if (plain) out.push(plain);
        plain = "";
        used.add(m.i);
        const col = MARK[m.color];
        out.push(
          <span key={`${li}-${k}`} style={{ color: col, background: `${col}22`, borderBottom: `2px solid ${col}`, borderRadius: 3 }}>
            {m.text}
          </span>
        );
        k += m.text.length;
      } else {
        plain += line[k++];
      }
    }
    if (plain) out.push(plain);
    return out;
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div style={codeBox}>
        {lines.map((l, i) => (
          <div key={i}>{l ? renderLine(l, i) : " "}</div>
        ))}
      </div>
      {marks.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {marks.map((m, i) => (
            <li key={i} className="flex items-center gap-2 text-[14px]">
              <span className="shrink-0 rounded-md px-1.5 py-0.5 text-[13px]" style={{ fontFamily: FONT_MONO, color: MARK[m.color], background: `${MARK[m.color]}22` }}>
                {m.text}
              </span>
              <span style={{ color: C.muted }}>—</span>
              <span>{m.label}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ───────── code → browser ───────── */

const PAGE_CSS = "html,body{margin:0}body{padding:10px 12px;font:15px/1.4 system-ui,-apple-system,Segoe UI,sans-serif;color:#1A1D2B;background:#fff}h1,h2,h3,p,ul,ol{margin:0 0 8px}";

function Preview({ code, html, css = "", height = 120 }: { code?: string[]; html: string; css?: string; height?: number }) {
  return (
    <div className="flex flex-col gap-2">
      {code && <div style={codeBox}>{code.join("\n")}</div>}
      {code && (
        <span className="flex items-center gap-2 text-[12px]" style={{ fontFamily: FONT_MONO, color: C.muted }}>
          <Arrow down /> БРАУЗЕР ПОКАЖЕ
        </span>
      )}
      <div className="overflow-hidden rounded-xl border" style={{ borderColor: C.line }}>
        <div className="flex h-7 items-center gap-1.5 px-2.5" style={{ background: "#E4E6EE" }}>
          {["#FF6B6B", "#FFC94D", "#4FD18B"].map((c) => (
            <span key={c} className="h-2 w-2 rounded-full" style={{ background: c }} />
          ))}
          <span className="ml-2 rounded px-2 text-[11px]" style={{ fontFamily: FONT_MONO, background: "#fff", color: "#5D6275" }}>
            мій-сайт.html
          </span>
        </div>
        {/* sandbox: no scripts, no navigation — only a picture of the page */}
        <iframe
          title="Як це покаже браузер"
          sandbox=""
          srcDoc={`<!doctype html><meta charset="utf-8"><style>${PAGE_CSS}${css}</style>${html}`}
          style={{ display: "block", width: "100%", height, border: 0, background: "#fff" }}
        />
      </div>
    </div>
  );
}

/* ───────── steps with arrows ───────── */

function Flow({ steps }: { steps: { icon: SchemeIcon; label: string; note?: string }[] }) {
  return (
    <ol className="m-0 flex list-none flex-col items-stretch p-0">
      {steps.map((st, i) => (
        <li key={i} className="flex flex-col items-stretch">
          <div className="flex items-center gap-3 rounded-xl border px-3 py-2.5" style={{ borderColor: C.line, background: C.card }}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{ background: "var(--acc-soft)", color: "var(--acc)" }}>
              <Icon name={st.icon} />
            </span>
            <span className="flex flex-col">
              <b className="text-[15px]">{st.label}</b>
              {st.note && (
                <span className="text-[13px]" style={{ color: C.muted }}>
                  {st.note}
                </span>
              )}
            </span>
            <span className="ml-auto text-[12px]" style={{ fontFamily: FONT_MONO, color: C.muted }}>
              {i + 1}
            </span>
          </div>
          {i < steps.length - 1 && (
            <span className="flex justify-center py-1" style={{ color: C.muted }}>
              <Arrow down />
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

/* ───────── nested tags ───────── */

function Tree({ node, depth = 0 }: { node: TreeNode; depth?: number }) {
  const palette = [MARK.tag, MARK.prop, MARK.value, MARK.attr];
  const col = palette[depth % palette.length];
  return (
    <div>
      <span className="inline-block rounded-md px-2 py-0.5 text-[13px]" style={{ fontFamily: FONT_MONO, color: col, background: `${col}1F`, border: `1px solid ${col}55` }}>
        {node.label}
      </span>
      {node.children && (
        <div className="ml-3 mt-1 flex flex-col gap-1 border-l-2 pl-0" style={{ borderColor: C.line }}>
          {node.children.map((c, i) => (
            <div key={i} className="relative pl-4">
              <span className="absolute left-0 top-[11px] h-[2px] w-3" style={{ background: C.line }} />
              <Tree node={c} depth={depth + 1} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────── box model ───────── */

function BoxModel({ layers }: { layers: { label: string; note: string }[] }) {
  const styles: React.CSSProperties[] = [
    { border: `2px dashed ${C.almost}`, background: "#2A211633" },
    { border: "4px solid var(--acc)", background: "transparent" },
    { border: `2px dotted ${MARK.prop}`, background: "#6FE3FF14" },
    { border: `2px solid ${MARK.value}`, background: "#3DF5A722" },
  ];
  const colors = [C.almost, "var(--acc)", MARK.prop, MARK.value];
  const render = (i: number): React.ReactNode => {
    const l = layers[i];
    if (!l) return null;
    const last = i === layers.length - 1;
    return (
      <div className="flex flex-col rounded-lg" style={{ ...styles[i % styles.length], padding: last ? "10px 8px" : "6px 10px 10px" }}>
        <span className={`text-[12px] ${last ? "text-center" : ""}`} style={{ fontFamily: FONT_MONO, color: colors[i % colors.length] }}>
          {l.label} <span style={{ color: C.muted }}>· {l.note}</span>
        </span>
        {!last && <div className="mt-1.5">{render(i + 1)}</div>}
      </div>
    );
  };
  return render(0);
}

/* ───────── two columns ───────── */

function Compare({ mono, left, right }: { mono?: boolean; left: { title: string; good?: boolean; items: string[] }; right: { title: string; good?: boolean; items: string[] } }) {
  const col = (c: { title: string; good?: boolean; items: string[] }) => {
    const tone = c.good === true ? C.success : c.good === false ? C.danger : C.text;
    return (
      <div className="flex flex-col gap-2 rounded-xl border p-3" style={{ borderColor: c.good === undefined ? C.line : `${tone}66`, background: C.card }}>
        <b className="flex items-center gap-1.5 text-[14px]" style={{ color: tone, fontFamily: c.title.includes("=") ? FONT_MONO : undefined }}>
          {c.good === true && <span aria-hidden="true">✓</span>}
          {c.good === false && <span aria-hidden="true">✗</span>}
          {c.title}
        </b>
        {c.items.map((t, i) => (
          <span key={i} className="break-words text-[13px] leading-[18px]" style={{ fontFamily: mono ? FONT_MONO : undefined, color: mono ? C.text : C.muted }}>
            {mono ? t : `• ${t}`}
          </span>
        ))}
      </div>
    );
  };
  return (
    <div className="grid grid-cols-2 gap-2">
      {col(left)}
      {col(right)}
    </div>
  );
}

/* ───────── code → meaning ───────── */

function Pairs({ rows }: { rows: [string, string][] }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border" style={{ borderColor: C.line }}>
      {rows.map(([a, b], i) => (
        <div key={i} className="flex items-center gap-2 px-3 py-2.5" style={{ background: i % 2 ? C.bg : C.card }}>
          <span className="shrink-0 rounded-md px-1.5 py-0.5 text-[13px]" style={{ fontFamily: FONT_MONO, color: MARK.prop, background: `${MARK.prop}1A` }}>
            {a}
          </span>
          <span style={{ color: C.muted }}>
            <Arrow />
          </span>
          <span className="text-[14px] leading-[18px]">{b}</span>
        </div>
      ))}
    </div>
  );
}

/* ───────── flex rows ───────── */

function FlexRows({ rows }: { rows: ("flex-start" | "center" | "space-between" | "flex-end")[] }) {
  const blocks = [MARK.tag, MARK.prop, MARK.value];
  return (
    <div className="flex flex-col gap-3">
      {rows.map((j) => (
        <div key={j} className="flex flex-col gap-1">
          <span className="text-[12px]" style={{ fontFamily: FONT_MONO, color: C.muted }}>
            justify-content: <span style={{ color: MARK.value }}>{j}</span>
          </span>
          <div className="flex gap-1.5 rounded-lg p-1.5" style={{ justifyContent: j, border: `1px dashed ${C.muted}66`, background: "#0A0B0F" }}>
            {blocks.map((c, i) => (
              <span key={i} className="flex h-7 w-10 items-center justify-center rounded text-[12px] font-bold" style={{ background: c, color: "#1A1D2B" }}>
                {i + 1}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ───────── colour swatches ───────── */

function Swatches({ items }: { items: { code: string; color: string; label: string }[] }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {items.map((it) => (
        <div key={it.code} className="flex flex-col overflow-hidden rounded-xl border" style={{ borderColor: C.line, background: C.card }}>
          <span className="h-14" style={{ background: it.color }} />
          <span className="break-all px-2 pt-1.5 text-[12px]" style={{ fontFamily: FONT_MONO }}>
            {it.code}
          </span>
          <span className="px-2 pb-2 text-[12px]" style={{ color: C.muted }}>
            {it.label}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ───────── small icons ───────── */

function Arrow({ down }: { down?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: down ? "rotate(90deg)" : undefined }}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Icon({ name }: { name: SchemeIcon }) {
  const p = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  switch (name) {
    case "user":
      return (
        <svg {...p}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
        </svg>
      );
    case "browser":
      return (
        <svg {...p}>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 9h18M7 6.5h.01M10 6.5h.01" />
        </svg>
      );
    case "server":
      return (
        <svg {...p}>
          <rect x="4" y="3" width="16" height="7" rx="1.5" />
          <rect x="4" y="14" width="16" height="7" rx="1.5" />
          <path d="M8 6.5h.01M8 17.5h.01" />
        </svg>
      );
    case "page":
      return (
        <svg {...p}>
          <path d="M6 3h9l4 4v14H6z" />
          <path d="M9 12h7M9 16h5" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...p}>
          <path d="M13 2L4 14h7l-1 8 9-12h-7z" />
        </svg>
      );
    case "gear":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
        </svg>
      );
  }
}
