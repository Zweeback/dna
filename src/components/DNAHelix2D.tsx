/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Info, HelpCircle, Flame, AlertTriangle } from "lucide-react";

interface DNAHelix2DProps {
  sequence: string;
  mutatedAt?: number[];
  isXORParity?: boolean;
}

const COMPLEMENTS: Record<string, string> = {
  A: "T",
  T: "A",
  C: "G",
  G: "C",
};

const BASE_COLORS: Record<string, { bg: string; text: string; label: string; border: string }> = {
  A: { bg: "rgba(52, 211, 153, 0.15)", text: "text-emerald-400", label: "Adenin (A)", border: "border-emerald-500/45" },
  C: { bg: "rgba(56, 189, 248, 0.15)", text: "text-sky-400", label: "Cytosin (C)", border: "border-sky-500/45" },
  G: { bg: "rgba(251, 191, 36, 0.15)", text: "text-amber-400", label: "Guanin (G)", border: "border-amber-500/45" },
  T: { bg: "rgba(244, 63, 94, 0.15)", text: "text-rose-400", label: "Thymin (T)", border: "border-rose-500/45" },
};

export function DNAHelix2D({ sequence, mutatedAt = [], isXORParity = false }: DNAHelix2DProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!sequence || sequence.length === 0) return null;

  // Helix visual coordinates
  const width = 280;
  const stepY = 32;
  const paddingY = 24;
  const height = sequence.length * stepY + paddingY * 2;
  const centerX = width / 2;
  const waveRadius = 55;

  // Generate node arrays representing both strands
  const nodes = sequence.split("").map((leftBase, i) => {
    const rightBase = COMPLEMENTS[leftBase] || "A";
    const angle = i * 0.45; // step rotation of helical structure
    const sinVal = Math.sin(angle);
    const cosVal = Math.cos(angle);

    // Left strand coordinate
    const xl = centerX - sinVal * waveRadius;
    const yl = paddingY + i * stepY;

    // Right strand coordinate (opposite phase)
    const xr = centerX + sinVal * waveRadius;
    const yr = paddingY + i * stepY;

    // Hydrogen bonds count
    const isAT = (leftBase === "A" && rightBase === "T") || (leftBase === "T" && rightBase === "A");
    const bondCount = isAT ? 2 : 3;

    // Check if mutated
    const isMutated = mutatedAt.includes(i);

    return {
      index: i,
      leftBase,
      rightBase,
      xl,
      yl,
      xr,
      yr,
      sinVal,
      cosVal, // For 3D Z-index simulation (cos > 0 means left is in front, etc.)
      bondCount,
      isMutated,
    };
  });

  // SVG Paths for backbones
  let leftBackbonePath = "";
  let rightBackbonePath = "";

  nodes.forEach((node, idx) => {
    if (idx === 0) {
      leftBackbonePath = `M ${node.xl} ${node.yl}`;
      rightBackbonePath = `M ${node.xr} ${node.yr}`;
    } else {
      // Use smooth quadratic/cubic curves for gorgeous curvy spirals
      const prevNode = nodes[idx - 1];
      const cLeftY = (prevNode.yl + node.yl) / 2;
      const cRightY = (prevNode.yr + node.yr) / 2;
      leftBackbonePath += ` Q ${prevNode.xl} ${cLeftY}, ${node.xl} ${node.yl}`;
      rightBackbonePath += ` Q ${prevNode.xr} ${cRightY}, ${node.xr} ${node.yr}`;
    }
  });

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-mono text-cosmic-300 block uppercase">
          🧬 2D ZWEISTRANG-HELIX (SCHEMATISCH)
        </span>
        <span className="text-[9px] font-mono text-cosmic-400">
          5' ➔ 3' TEMPLATE | 3' ➔ 5' COMPLEMENT
        </span>
      </div>

      <div className="relative border border-cosmic-800 bg-cosmic-950/60 rounded-xl p-3 flex flex-col items-center">
        {/* Scrollable Helix Container */}
        <div className="w-full max-h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-cosmic-800 pr-1 select-none">
          <svg
            width="100%"
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            className="overflow-visible"
          >
            <defs>
              <linearGradient id="backbone-l" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#7c88ff" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#3a447c" stopOpacity="0.1" />
              </linearGradient>
              <linearGradient id="backbone-r" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#3a447c" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#7c88ff" stopOpacity="0.4" />
              </linearGradient>
              {/* Glow filter for mutations */}
              <filter id="mutation-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Backbones (Helical sugars/phosphates) */}
            <path
              d={leftBackbonePath}
              fill="none"
              stroke="rgba(124, 136, 255, 0.45)"
              strokeWidth={3}
              strokeLinecap="round"
            />
            <path
              d={rightBackbonePath}
              fill="none"
              stroke="rgba(124, 136, 255, 0.25)"
              strokeWidth={3}
              strokeLinecap="round"
            />

            {/* Hydrogen Bonds & Base pairs */}
            {nodes.map((node) => {
              const isHovered = hoveredIndex === node.index;
              const bondColor = node.isMutated
                ? "rgba(244, 63, 94, 0.6)"
                : isHovered
                ? "rgba(124, 136, 255, 0.85)"
                : "rgba(124, 136, 255, 0.2)";

              return (
                <g key={node.index} className="transition-all duration-250">
                  {/* Background link connection (Hydrogen bonds) */}
                  {Array.from({ length: node.bondCount }).map((_, bIdx) => {
                    // Spread the double or triple bonds slightly on the Y axis
                    const offsetDelta = (bIdx - (node.bondCount - 1) / 2) * 4;
                    const bondYl = node.yl + offsetDelta;
                    const bondYr = node.yr + offsetDelta;

                    return (
                      <line
                        key={bIdx}
                        x1={node.xl}
                        y1={bondYl}
                        x2={node.xr}
                        y2={bondYr}
                        stroke={bondColor}
                        strokeWidth={node.isMutated ? 1.5 : isHovered ? 2 : 1}
                        strokeDasharray={node.isMutated ? "1, 2" : "3, 1"}
                      />
                    );
                  })}

                  {/* Draw highlight aura if mutated or hovered */}
                  {node.isMutated && (
                    <circle
                      cx={node.xl}
                      cy={node.yl}
                      r={13}
                      fill="rgba(244, 63, 94, 0.25)"
                      stroke="#f43f5e"
                      strokeWidth={1}
                      filter="url(#mutation-glow)"
                    />
                  )}

                  {/* Left Nucleotide node (Template Strand) */}
                  <g
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIndex(node.index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  >
                    <circle
                      cx={node.xl}
                      cy={node.yl}
                      r={10.5}
                      fill={node.isMutated ? "#4c0519" : isHovered ? "rgba(88, 101, 242, 0.3)" : "#0c0f24"}
                      stroke={
                        node.isMutated
                          ? "#f43f5e"
                          : node.leftBase === "A"
                          ? "#34d399"
                          : node.leftBase === "C"
                          ? "#38bdf8"
                          : node.leftBase === "G"
                          ? "#fbbf24"
                          : "#f43f5e"
                      }
                      strokeWidth={isHovered ? 2 : 1.2}
                      className="transition-all duration-200"
                    />
                    <text
                      x={node.xl}
                      y={node.yl + 3.5}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="bold"
                      fontFamily="monospace"
                      fill={
                        node.leftBase === "A"
                          ? "#34d399"
                          : node.leftBase === "C"
                          ? "#38bdf8"
                          : node.leftBase === "G"
                          ? "#fbbf24"
                          : "#f43f5e"
                      }
                    >
                      {node.leftBase}
                    </text>
                  </g>

                  {/* Right Nucleotide node (Complementary Strand) */}
                  <g
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredIndex(node.index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  >
                    <circle
                      cx={node.xr}
                      cy={node.yr}
                      r={10.5}
                      fill="#0c0f24"
                      stroke={
                        node.rightBase === "A"
                          ? "#34d399"
                          : node.rightBase === "C"
                          ? "#38bdf8"
                          : node.rightBase === "G"
                          ? "#fbbf24"
                          : "#f43f5e"
                      }
                      strokeWidth={isHovered ? 2 : 1.2}
                      className="transition-all duration-200"
                    />
                    <text
                      x={node.xr}
                      y={node.yr + 3.5}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="bold"
                      fontFamily="monospace"
                      fill={
                        node.rightBase === "A"
                          ? "#34d399"
                          : node.rightBase === "C"
                          ? "#38bdf8"
                          : node.rightBase === "G"
                          ? "#fbbf24"
                          : "#f43f5e"
                      }
                    >
                      {node.rightBase}
                    </text>
                  </g>

                  {/* Draw base index number if hovered */}
                  {(isHovered || node.isMutated) && (
                    <text
                      x={centerX}
                      y={node.yl - 6}
                      textAnchor="middle"
                      fontSize="8"
                      fontFamily="monospace"
                      fill={node.isMutated ? "#f43f5e" : "#e0e7ff"}
                      className="font-semibold bg-cosmic-950 px-1"
                    >
                      {node.isMutated
                        ? `MUTIERT @ NT #${node.index}`
                        : `${BASE_COLORS[node.leftBase]?.label.split(" ")[0]} ➔ ${
                            BASE_COLORS[node.rightBase]?.label.split(" ")[0]
                          } (#${node.index})`}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Legend */}
        <div className="w-full mt-3 pt-2.5 border-t border-cosmic-800/60 grid grid-cols-4 gap-1 text-[9px] font-mono text-center">
          <div className="flex items-center justify-center gap-1 bg-emerald-500/5 py-1 rounded border border-emerald-500/10 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> A (Adenin)
          </div>
          <div className="flex items-center justify-center gap-1 bg-sky-500/5 py-1 rounded border border-sky-500/10 text-sky-400">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400"></span> C (Cytosin)
          </div>
          <div className="flex items-center justify-center gap-1 bg-amber-500/5 py-1 rounded border border-amber-500/10 text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span> G (Guanin)
          </div>
          <div className="flex items-center justify-center gap-1 bg-rose-500/5 py-1 rounded border border-rose-500/10 text-rose-400">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span> T (Thymin)
          </div>
        </div>

        {/* Bio-Structural note */}
        <p className="text-[10px] text-cosmic-350 leading-relaxed mt-2 text-center flex items-center justify-center gap-1">
          <Info className="w-3.5 h-3.5 text-cosmic-400 inline" />
          Wasserstoffbrücken: <strong className="text-white">A=T</strong> (Doppelbindung) | <strong className="text-white">G≡C</strong> (Dreifachbindung)
        </p>
      </div>
    </div>
  );
}
