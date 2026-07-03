/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { GOLDMAN_TRANSITION } from "../dna_utils";
import { Info, HelpCircle } from "lucide-react";

export function TransitionMatrix() {
  const [hoveredBase, setHoveredBase] = useState<string | null>(null);

  const bases = ["A", "C", "G", "T"];

  // Coordinates for the SVG circle nodes representing the bases
  const positions: Record<string, { x: number; y: number; color: string; bg: string }> = {
    A: { x: 100, y: 70, color: "text-emerald-400", bg: "rgba(52, 211, 153, 0.2)" },
    C: { x: 260, y: 70, color: "text-blue-400", bg: "rgba(96, 165, 250, 0.2)" },
    G: { x: 260, y: 210, color: "text-amber-400", bg: "rgba(251, 191, 36, 0.2)" },
    T: { x: 100, y: 210, color: "text-rose-400", bg: "rgba(248, 113, 113, 0.2)" },
  };

  return (
    <div className="bg-cosmic-900/60 border border-cosmic-800 rounded-xl p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-display font-semibold text-white tracking-wider flex items-center gap-2">
          MEALY-ÜBERGANGSAUTOMAT (GOLDMAN 2013)
        </h3>
        <span className="text-[10px] font-mono text-cosmic-400 flex items-center gap-1">
          <Info className="w-3 h-3 text-cosmic-300" /> Hover über Tabelle oder Knoten
        </span>
      </div>

      <div className="flex flex-col lg:flex-row gap-5 items-center justify-between flex-grow">
        {/* State Machine Graphic (SVG) */}
        <div className="relative w-full max-w-[360px] aspect-[360/280] bg-cosmic-950/50 rounded-lg p-2 border border-cosmic-800/60 flex items-center justify-center">
          <svg className="w-full h-full" viewBox="0 0 360 280">
            {/* Draw Arrows/Links between states */}
            {bases.map((fromBase) => {
              const from = positions[fromBase];
              return GOLDMAN_TRANSITION[fromBase].map((toBase, tritIdx) => {
                const to = positions[toBase];
                if (!from || !to) return null;

                // Create control points for beautiful curved arrows
                // Offset curve based on trit index to separate parallel lines
                const dx = to.x - from.x;
                const dy = to.y - from.y;
                const len = Math.sqrt(dx * dx + dy * dy);
                const ux = dx / len;
                const uy = dy / len;

                // Normal vector
                const nx = -uy;
                const ny = ux;

                // Adjust curve height based on trit
                const curveHeight = (tritIdx - 1) * 15;
                const cx = (from.x + to.x) / 2 + nx * curveHeight;
                const cy = (from.y + to.y) / 2 + ny * curveHeight;

                const isHighlighted = hoveredBase === fromBase;
                const isDull = hoveredBase !== null && hoveredBase !== fromBase;

                return (
                  <g key={`${fromBase}-${toBase}-${tritIdx}`} className="transition-all duration-300">
                    <path
                      d={`M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}`}
                      fill="none"
                      stroke={
                        isHighlighted
                          ? tritIdx === 0
                            ? "#10b981"
                            : tritIdx === 1
                            ? "#3b82f6"
                            : "#f59e0b"
                          : "rgba(58, 68, 124, 0.25)"
                      }
                      strokeWidth={isHighlighted ? 2.5 : 1}
                      strokeDasharray={isHighlighted ? "none" : "3,3"}
                      className="transition-all duration-200"
                    />
                    {/* Tiny text offset showing trit code */}
                    {isHighlighted && (
                      <rect
                        x={cx - 5}
                        y={cy - 6}
                        width={10}
                        height={12}
                        rx={2}
                        fill="#0c0f24"
                        stroke="rgba(124, 136, 255, 0.4)"
                        strokeWidth={0.5}
                      />
                    )}
                    {isHighlighted && (
                      <text
                        x={cx}
                        y={cy + 3}
                        fontSize="9 text-center"
                        fontFamily="monospace"
                        fill={tritIdx === 0 ? "#34d399" : tritIdx === 1 ? "#60a5fa" : "#fbbf24"}
                        textAnchor="middle"
                        className="font-bold"
                      >
                        {tritIdx}
                      </text>
                    )}
                  </g>
                );
              });
            })}

            {/* Draw Base Nodes */}
            {bases.map((base) => {
              const p = positions[base];
              const isHovered = hoveredBase === base;
              return (
                <g
                  key={base}
                  className="cursor-pointer group"
                  onMouseEnter={() => setHoveredBase(base)}
                  onMouseLeave={() => setHoveredBase(null)}
                >
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={24}
                    fill={p.bg}
                    stroke={isHovered ? "#5865f2" : "rgba(124, 136, 255, 0.3)"}
                    strokeWidth={isHovered ? 2.5 : 1.5}
                    className="transition-all duration-300"
                  />
                  <text
                    x={p.x}
                    y={p.y + 6}
                    textAnchor="middle"
                    className={`font-mono font-bold text-sm ${p.color} fill-current select-none`}
                  >
                    {base}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Transition Table */}
        <div className="w-full flex-grow text-xs">
          <p className="text-[11px] text-cosmic-300 leading-relaxed mb-3">
            Die Natur wiederholt oft dieselbe Base (z.B. <code className="text-red-400">AAA</code>), was chemisch instabil ist.
            Wir kodieren mathematisch in Trits (Mittelwert 3), wobei der Automat basierend auf der <strong>vorherigen Base</strong> die Folgebase wählt. Eine Base wiederholt sich so <strong>niemals</strong>.
          </p>
          <div className="border border-cosmic-800 rounded-lg overflow-hidden bg-cosmic-950/30">
            <table className="w-full text-left border-collapse font-mono">
              <thead>
                <tr className="bg-cosmic-800/50 text-[10px] text-cosmic-300 border-b border-cosmic-800">
                  <th className="p-2 pl-3">Letzte Base</th>
                  <th className="p-2 text-emerald-400 bg-emerald-500/5">Trit 0</th>
                  <th className="p-2 text-blue-400 bg-blue-500/5">Trit 1</th>
                  <th className="p-2 text-amber-400 bg-amber-500/5">Trit 2</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cosmic-800/40">
                {bases.map((base) => {
                  const transitions = GOLDMAN_TRANSITION[base];
                  const isHovered = hoveredBase === base;
                  return (
                    <tr
                      key={base}
                      className={`transition-colors duration-200 cursor-pointer ${
                        isHovered ? "bg-cosmic-550/10 text-white font-semibold" : "text-cosmic-300 hover:bg-cosmic-800/20"
                      }`}
                      onMouseEnter={() => setHoveredBase(base)}
                      onMouseLeave={() => setHoveredBase(null)}
                    >
                      <td className="p-2 pl-3 font-bold border-r border-cosmic-800/40">{base}</td>
                      <td className={`p-2 ${isHovered ? "bg-emerald-500/10 text-emerald-300" : ""}`}>
                        {transitions[0]}
                      </td>
                      <td className={`p-2 ${isHovered ? "bg-blue-500/10 text-blue-300" : ""}`}>
                        {transitions[1]}
                      </td>
                      <td className={`p-2 ${isHovered ? "bg-amber-500/10 text-amber-300" : ""}`}>
                        {transitions[2]}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
