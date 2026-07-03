/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Dna, 
  Cpu, 
  Sparkles, 
  Zap, 
  Compass, 
  Info,
  HelpCircle
} from "lucide-react";
import { motion } from "motion/react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  base: string;
  color: string;
  radius: number;
  pulse: number;
}

export function CellularEngine() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Simulation speed & play state
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [simSpeed, setSimSpeed] = useState<number>(1);
  const [selectedPhase, setSelectedPhase] = useState<"transcription" | "translation" | "replication">("transcription");
  
  // Interactive molecular details to show in HUD
  const [hudStats, setHudStats] = useState({
    helicaseState: "STANDBY",
    polymeraseState: "SYNTHETISIEREND",
    ribosomeState: "BEREIT",
    currentCodon: "AUG (Start)",
    synthesizedPeptide: "Met",
    efficiency: "99.8%"
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;

    // Handle resizing dynamically
    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    };
    window.addEventListener("resize", handleResize);

    // Setup free-floating organic molecules for cell cytoplasm simulation
    const cytoplasmicParticles: Particle[] = [];
    const numParticles = 45;
    const baseLetters = ["A", "U", "G", "C", "T"];
    const baseColors: Record<string, string> = {
      A: "#10b981", // green
      U: "#a855f7", // purple (Uracil)
      T: "#f43f5e", // red
      G: "#f59e0b", // yellow
      C: "#0ea5e9"  // blue
    };

    for (let i = 0; i < numParticles; i++) {
      const type = baseLetters[Math.floor(Math.random() * baseLetters.length)];
      cytoplasmicParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        base: type,
        color: baseColors[type],
        radius: Math.random() * 4 + 3,
        pulse: Math.random() * Math.PI
      });
    }

    // Animation timestamps/offsets
    let ticks = 0;

    // Codon translations
    const geneticCode: Record<string, { name: string; abbrev: string }> = {
      AUG: { name: "Methionin", abbrev: "Met (Start)" },
      UUU: { name: "Phenylalanin", abbrev: "Phe" },
      UUC: { name: "Phenylalanin", abbrev: "Phe" },
      UAA: { name: "Stop", abbrev: "Stop" },
      UAG: { name: "Stop", abbrev: "Stop" },
      UGA: { name: "Stop", abbrev: "Stop" },
      CCG: { name: "Prolin", abbrev: "Pro" },
      GGC: { name: "Glycin", abbrev: "Gly" },
      AAA: { name: "Lysin", abbrev: "Lys" },
      GUA: { name: "Valin", abbrev: "Val" },
      CAC: { name: "Histidin", abbrev: "His" },
    };

    // Main drawing loop
    const render = () => {
      // 1. Draw organic biological fluid background
      ctx.fillStyle = "#040612";
      ctx.fillRect(0, 0, width, height);

      // Create a glowing cell nucleus aura background
      const nucleusGlow = ctx.createRadialGradient(
        width / 2, height / 2, 50,
        width / 2, height / 2, width * 0.7
      );
      nucleusGlow.addColorStop(0, "#080c25");
      nucleusGlow.addColorStop(0.5, "#040615");
      nucleusGlow.addColorStop(1, "#020308");
      ctx.fillStyle = nucleusGlow;
      ctx.fillRect(0, 0, width, height);

      // Simple cytoplasm wave cells floating around
      ctx.strokeStyle = "rgba(124,136,255,0.02)";
      ctx.lineWidth = 1;
      for (let w = 0; w < 4; w++) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 30) {
          const y = (height * 0.25) * w + Math.sin(ticks * 0.005 + x * 0.008 + w) * 15;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Draw floating cytoplasmic nucleobase assets (Brownian suspension)
      cytoplasmicParticles.forEach((p) => {
        if (isPlaying) {
          p.x += p.vx * simSpeed;
          p.y += p.vy * simSpeed;
          p.pulse += 0.02 * simSpeed;

          // Boundary wraps
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        const currentRad = p.radius + Math.sin(p.pulse) * 1;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.18;
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentRad + 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(p.x, p.y, currentRad, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 8px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(p.base, p.x, p.y + 0.5);
      });
      ctx.globalAlpha = 1.0; // Reset alpha

      // 2. Select phase rendering
      if (selectedPhase === "transcription") {
        renderTranscription(ctx, width, height, ticks);
      } else if (selectedPhase === "translation") {
        renderTranslation(ctx, width, height, ticks);
      } else if (selectedPhase === "replication") {
        renderReplication(ctx, width, height, ticks);
      }

      if (isPlaying) {
        ticks += 1 * simSpeed;
      }
      animId = requestAnimationFrame(render);
    };

    // Rendering transcription engine (RNA Polymerase sliding on DNA)
    const renderTranscription = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
      const centerY = h / 2;
      const polyX = w * 0.5;
      const waveAmp = 55;
      const strandLen = w * 1.2;

      // Draw original double-stranded template DNA
      // Before polymerase (left side): single strands unzipped, inside polymerase: active transcription, right side: zipped double strand
      ctx.lineWidth = 2.5;

      // Generate points for DNA
      const dnaStep = 22;
      const points: Array<{ x: number; y1: number; y2: number; base1: string; base2: string; angle: number }> = [];
      const seqPattern = "TACCCGGCCTACTAATGGGGCCACACT"; // Start codon TAC (complements to AUG)
      const complements: Record<string, string> = { A: "T", T: "A", C: "G", G: "C", U: "A" };

      for (let x = -50; x < strandLen; x += dnaStep) {
        const index = Math.floor((x + 100) / dnaStep) % seqPattern.length;
        const b1 = seqPattern[index];
        const b2 = complements[b1];

        // Custom wave calculations based on distance from Polymerase
        const distFromPoly = x - polyX;
        let scale = 1.0;
        if (distFromPoly < -160) {
          scale = 0.2; // closely zipped
        } else if (distFromPoly > 120) {
          scale = 0.2; // zipped back
        } else {
          // unzipped state inside the bubble
          scale = Math.max(0.2, 1.2 - Math.abs(distFromPoly) / 140);
        }

        const angle = x * 0.02 - t * 0.015;
        const sinVal = Math.sin(angle);
        
        const yOffset1 = sinVal * waveAmp * scale;
        const yOffset2 = -sinVal * waveAmp * scale;

        points.push({
          x,
          y1: centerY + yOffset1,
          y2: centerY + yOffset2,
          base1: b1,
          base2: b2,
          angle
        });
      }

      // Draw backbone lines
      ctx.strokeStyle = "rgba(124, 136, 255, 0.4)";
      ctx.beginPath();
      points.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y1);
        else ctx.lineTo(pt.x, pt.y1);
      });
      ctx.stroke();

      ctx.strokeStyle = "rgba(124, 136, 255, 0.2)";
      ctx.beginPath();
      points.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y2);
        else ctx.lineTo(pt.x, pt.y2);
      });
      ctx.stroke();

      // Draw nitrogen base pairs connections (only when zipped)
      points.forEach((pt) => {
        const distFromPoly = pt.x - polyX;
        if (Math.abs(distFromPoly) > 130) {
          // zipped bases
          ctx.strokeStyle = "rgba(124, 136, 255, 0.25)";
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y1);
          ctx.lineTo(pt.x, pt.y2);
          ctx.stroke();
        }
      });

      // DRAW RNA POLYMERASE COMPLEX (The biological superstar)
      const rPolySizeX = 140;
      const rPolySizeY = 110;
      
      const polyGrad = ctx.createRadialGradient(
        polyX - 20, centerY - 10, 10,
        polyX, centerY, 80
      );
      polyGrad.addColorStop(0, "rgba(88, 101, 242, 0.35)");
      polyGrad.addColorStop(0.6, "rgba(34, 197, 94, 0.12)");
      polyGrad.addColorStop(1, "rgba(20, 24, 45, 0.0)");

      ctx.fillStyle = polyGrad;
      ctx.beginPath();
      ctx.ellipse(polyX, centerY, rPolySizeX, rPolySizeY, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(34, 197, 94, 0.4)";
      ctx.setLineDash([4, 12]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(polyX, centerY, rPolySizeX, rPolySizeY, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Glow label for RNA Polymerase
      ctx.fillStyle = "#34d399";
      ctx.font = "bold 9px monospace";
      ctx.fillText("⚡ [ ENZYM: RNA-POLYMERASE II ]", polyX - 60, centerY - rPolySizeY + 18);

      // Draw nucleobases around the unzipped bubble
      points.forEach((pt) => {
        const distFromPoly = pt.x - polyX;
        if (Math.abs(distFromPoly) <= 150) {
          const isLFront = Math.cos(pt.angle) > 0;

          // Base 1 (Template)
          ctx.fillStyle = isLFront ? "#0c1033" : "#050614";
          ctx.strokeStyle = pt.base1 === "A" ? "#10b981" : pt.base1 === "T" ? "#f43f5e" : pt.base1 === "G" ? "#f59e0b" : "#0ea5e9";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y1, 6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = ctx.strokeStyle;
          ctx.font = "bold 6.5px monospace";
          ctx.fillText(pt.base1, pt.x - 3, pt.y1 + 2);

          // Base 2 (Complementary coding strand)
          ctx.fillStyle = "#050614";
          ctx.strokeStyle = pt.base2 === "A" ? "#10b981" : pt.base2 === "T" ? "#f43f5e" : pt.base2 === "G" ? "#f59e0b" : "#0ea5e9";
          ctx.beginPath();
          ctx.arc(pt.x, pt.y2, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 5.5px monospace";
          ctx.fillText(pt.base2, pt.x - 2.5, pt.y2 + 2);
        }
      });

      // GROWING mRNA STRAND Flapping off on top (from unzipped template)
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(168, 85, 247, 0.7)"; // purple mRNA line
      ctx.beginPath();
      
      const rnaPoints: Array<{ x: number; y: number; base: string }> = [];
      const rnaPattern = "AUGGGCCGGAUGAUUACCCCGGUGUGA"; // Complements of template

      // Trace mRNA starting inside polymerase bubble and exiting to top-left
      for (let i = 0; i < 9; i++) {
        const rx = polyX - (i * 24);
        // wavy tail going upwards
        const ry = centerY - 20 - (i * 12) + Math.sin(t * 0.04 + i) * 10;
        const base = rnaPattern[i % rnaPattern.length];
        rnaPoints.push({ x: rx, y: ry, base });
      }

      // Draw mRNA line backbone
      for (let i = 0; i < rnaPoints.length - 1; i++) {
        if (i === 0) ctx.moveTo(rnaPoints[i].x, rnaPoints[i].y);
        ctx.quadraticCurveTo(
          (rnaPoints[i].x + rnaPoints[i+1].x) / 2, 
          (rnaPoints[i].y + rnaPoints[i+1].y) / 2, 
          rnaPoints[i+1].x, 
          rnaPoints[i+1].y
        );
      }
      ctx.stroke();

      // Draw mRNA nucleobase beads
      rnaPoints.forEach((rp, idx) => {
        ctx.fillStyle = "#1e1135";
        // Color Uracil (U) distinctly
        ctx.strokeStyle = rp.base === "U" ? "#a855f7" : rp.base === "A" ? "#10b981" : rp.base === "G" ? "#f59e0b" : "#0ea5e9";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = rp.base === "U" ? "#d8b4fe" : "#ffffff";
        ctx.font = "bold 7px monospace";
        ctx.fillText(rp.base, rp.x - 3, rp.y + 2.5);

        // 5' label on tip of mRNA
        if (idx === rnaPoints.length - 1) {
          ctx.fillStyle = "#a855f7";
          ctx.font = "bold 9px monospace";
          ctx.fillText("5' mRNA-END", rp.x - 20, rp.y - 10);
        }
      });

      // Callout box with explanations
      ctx.fillStyle = "rgba(13, 16, 35, 0.8)";
      ctx.strokeStyle = "rgba(52, 211, 153, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(w * 0.08, h - 85, w * 0.84, 55, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#34d399";
      ctx.font = "bold 10px font-sans";
      ctx.fillText("▎ TRANSKRIPTIONSMOMENT (DNA ➔ mRNA)", w * 0.1, h - 68);
      
      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px font-sans";
      ctx.fillText("Die RNA-Polymerase entwindet die DNA und baut eine komplementäre mRNA auf. Dabei wird Thymin (T) durch Uracil (U) ersetzt.", w * 0.1, h - 48);
    };

    // Rendering translation engine (Ribosome translating mRNA to Peptide chain)
    const renderTranslation = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
      const centerY = h / 2 + 10;
      const riboX = w * 0.5;

      // Draw flat horizontal mRNA strand moving from templates
      ctx.strokeStyle = "rgba(168, 85, 247, 0.45)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(30, centerY);
      ctx.lineTo(w - 30, centerY);
      ctx.stroke();

      // Place nucleobases on mRNA
      const rnaStep = 24;
      const codons = ["A", "U", "G", "C", "C", "G", "G", "G", "C", "A", "A", "A", "U", "A", "A"];
      const mrnaNodes: Array<{ x: number; base: string }> = [];
      const codonColors: Record<string, string> = {
        A: "#10b981", U: "#a855f7", G: "#f59e0b", C: "#0ea5e9"
      };

      for (let x = 60; x < w - 50; x += rnaStep) {
        const geneIdx = Math.floor((x - 60) / rnaStep) % codons.length;
        const base = codons[geneIdx];
        mrnaNodes.push({ x, base });

        // Base visual circle
        ctx.fillStyle = "#0c051a";
        ctx.strokeStyle = codonColors[base];
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, centerY, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 8px monospace";
        ctx.fillText(base, x - 3, centerY + 2.5);
      }

      // DRAW THE RIBOSOME STRUCTURE
      // Large 50S subunit (top) & Small 30S subunit (bottom) squeezing mRNA
      const rAuraGrad = ctx.createRadialGradient(
        riboX, centerY - 25, 10,
        riboX, centerY - 25, 95
      );
      rAuraGrad.addColorStop(0, "rgba(239, 68, 68, 0.16)");
      rAuraGrad.addColorStop(1, "rgba(4, 6, 18, 0.0)");
      ctx.fillStyle = rAuraGrad;
      ctx.beginPath();
      ctx.arc(riboX, centerY - 20, 100, 0, Math.PI * 2);
      ctx.fill();

      // Large subunit 50S (Top crown-like dome)
      ctx.fillStyle = "rgba(239, 68, 68, 0.15)";
      ctx.strokeStyle = "rgba(239, 68, 68, 0.4)";
      ctx.lineWidth = 1.8;
      
      ctx.beginPath();
      // Draw smooth dome representing ribosome top halves
      ctx.arc(riboX, centerY - 24, 60, Math.PI, 0, false);
      ctx.bezierCurveTo(riboX + 60, centerY - 15, riboX + 30, centerY - 10, riboX, centerY - 12);
      ctx.bezierCurveTo(riboX - 30, centerY - 10, riboX - 60, centerY - 15, riboX - 60, centerY - 24);
      ctx.fill();
      ctx.stroke();

      // Small subunit 30S (Bottom platter)
      ctx.fillStyle = "rgba(239, 68, 68, 0.12)";
      ctx.strokeStyle = "rgba(239, 68, 68, 0.3)";
      ctx.beginPath();
      ctx.ellipse(riboX, centerY + 18, 55, 23, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f87171";
      ctx.font = "bold 8.5px monospace";
      ctx.fillText("☄️ [ ENZYM-MATRIZE: RIBOSOM 80S ]", riboX - 70, centerY - 72);

      // THREE TRANSLATION SITES INSIDE THE RIBOSOME (E, P, A)
      const siteSpacing = 24;
      const sites = [
        { label: "E-Site", x: riboX - siteSpacing, color: "rgba(244,63,94,0.3)" },
        { label: "P-Site", x: riboX, color: "rgba(234,179,8,0.3)" },
        { label: "A-Site", x: riboX + siteSpacing, color: "rgba(16,185,129,0.3)" }
      ];

      sites.forEach((st) => {
        ctx.strokeStyle = st.color;
        ctx.setLineDash([2, 5]);
        ctx.strokeRect(st.x - 10, centerY - 38, 20, 24);
        ctx.setLineDash([]);
        
        ctx.fillStyle = "#ef4444";
        ctx.font = "6px monospace";
        ctx.fillText(st.label.split("-")[0], st.x - 3, centerY - 42);
      });

      // tRNA molecule docking in the P-site
      const trnaX = riboX;
      const trnaY = centerY - 30;

      // Draw stylized glowing clover-leaf tRNA
      ctx.strokeStyle = "rgba(234, 179, 8, 0.5)";
      ctx.fillStyle = "rgba(234, 179, 8, 0.15)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(trnaX, trnaY);
      ctx.lineTo(trnaX - 8, trnaY - 14);
      ctx.arc(trnaX - 8, trnaY - 20, 6, Math.PI/2, Math.PI * 1.5);
      ctx.lineTo(trnaX - 4, trnaY - 26);
      ctx.arc(trnaX, trnaY - 32, 6, Math.PI, 0); // main loop
      ctx.lineTo(trnaX + 4, trnaY - 26);
      ctx.arc(trnaX + 8, trnaY - 20, 6, Math.PI * 1.5, Math.PI / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Active peptide chain carrying out of tRNA (floating upward chain of beautiful amino acid beads)
      const chainNodes: Array<{ x: number; y: number; label: string; col: string }> = [
        { x: trnaX, y: trnaY - 45, label: "Met", col: "#ec4899" },
        { x: trnaX + 5, y: trnaY - 60, label: "Pro", col: "#f43f5e" },
        { x: trnaX + 15, y: trnaY - 72, label: "Gly", col: "#10b981" },
        { x: trnaX + 12, y: trnaY - 86, label: "Lys", col: "#0ea5e9" },
        { x: trnaX + 22, y: trnaY - 98, label: "Val", col: "#a855f7" }
      ];

      // Draw peptide bonds (dashed connecting thread)
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(trnaX, trnaY - 32);
      chainNodes.forEach((nd) => {
        ctx.lineTo(nd.x, nd.y);
      });
      ctx.stroke();

      // Amino Acid Beads
      chainNodes.forEach((nd) => {
        const rad = 7.5;
        const beadGlow = ctx.createRadialGradient(nd.x - 2, nd.y - 2, 1, nd.x, nd.y, rad);
        beadGlow.addColorStop(0, "#ffffff");
        beadGlow.addColorStop(0.3, nd.col);
        beadGlow.addColorStop(1, "#03040a");

        ctx.fillStyle = beadGlow;
        ctx.beginPath();
        ctx.arc(nd.x, nd.y, rad, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(255,255,255,0.25)";
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 6px font-sans";
        ctx.fillText(nd.label, nd.x - 5, nd.y + 2);
      });

      // tRNA anticodon (matches code on mRNA)
      ctx.fillStyle = "#eab308";
      ctx.font = "7px font-mono";
      ctx.fillText("UAC ➔ CODE DOCK", trnaX + 12, trnaY - 6);

      // Callout box with explanations
      ctx.fillStyle = "rgba(13, 16, 35, 0.8)";
      ctx.strokeStyle = "rgba(244, 63, 94, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(w * 0.08, h - 85, w * 0.84, 55, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f87171";
      ctx.font = "bold 10px font-sans";
      ctx.fillText("▎ TRANSLATIONSMOMENT (mRNA ➔ PROTEINKETTE)", w * 0.1, h - 68);
      
      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px font-sans";
      ctx.fillText("Das Ribosom scannt die mRNA-Kette. tRNA-Transporter liefern Aminosäuren und knüpfen eine wachsende Polypeptidkette (Zell-Eiweiß).", w * 0.1, h - 48);
    };

    // Rendering replication engine (Helicase unzipping 1 double helix to 2 replication forks)
    const renderReplication = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
      const centerY = h / 2 - 10;
      const heliX = w * 0.45;
      
      // Draw DNA coming from right (intact double strand)
      // Unzipped strands going to left top and left bottom respectively (Y fork model)
      const dnaStep = 24;
      const points: Array<{ x: number; yt: number; yb: number; baseT: string; baseB: string }> = [];
      const codeChain = "ATTCGGCCCTATAGGTGGCC";
      const codingComplements: Record<string, string> = { A: "T", T: "A", C: "G", G: "C" };

      for (let x = 45; x < w * 1.1; x += dnaStep) {
        const rawIdx = Math.floor(x / dnaStep) % codeChain.length;
        const bT = codeChain[rawIdx];
        const bB = codingComplements[bT];

        let yt = centerY;
        let yb = centerY;

        if (x < heliX) {
          // split fork moving left
          const diff = heliX - x;
          const spreadY = Math.min(65, diff * 0.6);
          yt = centerY - spreadY;
          yb = centerY + spreadY;
        } else {
          // intact helical rotation waving
          const theta = x * 0.02 - t * 0.02;
          yt = centerY + Math.sin(theta) * 18;
          yb = centerY - Math.sin(theta) * 18;
        }

        points.push({ x, yt, yb, baseT: bT, baseB: bB });
      }

      // Draw zipped hydrogen connections
      points.forEach((pt) => {
        if (pt.x >= heliX) {
          ctx.strokeStyle = "rgba(124, 136, 255, 0.3)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.yt);
          ctx.lineTo(pt.x, pt.yb);
          ctx.stroke();
        }
      });

      // Draw strand backbones
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "rgba(124, 136, 255, 0.5)"; // Top strand
      ctx.beginPath();
      points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.yt);
        else ctx.lineTo(pt.x, pt.yt);
      });
      ctx.stroke();

      ctx.strokeStyle = "rgba(56, 189, 248, 0.4)"; // Bottom strand
      ctx.beginPath();
      points.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.yb);
        else ctx.lineTo(pt.x, pt.yb);
      });
      ctx.stroke();

      // HELICASE RING ENZYME Visualizer
      ctx.fillStyle = "rgba(245, 158, 11, 0.22)";
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(heliX, centerY, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Interactive internal core wheel spinner
      ctx.save();
      ctx.translate(heliX, centerY);
      ctx.rotate(t * 0.04);
      ctx.strokeStyle = "rgba(245, 158, 11, 0.6)";
      ctx.lineWidth = 1.2;
      for (let wheel = 0; wheel < 6; wheel++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -20);
        ctx.stroke();
        ctx.rotate(Math.PI / 3);
      }
      ctx.restore();

      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 8.5px monospace";
      ctx.fillText("⚡ [ ENZYM: HELIKASE - SPALTUNG ]", heliX - 65, centerY - 32);

      // Draw nucleobases for the Fork
      points.forEach((pt, i) => {
        // Only draw nucleobases on the left split branches or close to Helicase
        if (pt.x < heliX + 80) {
          // Top Bead
          ctx.fillStyle = "#0c0a1a";
          ctx.strokeStyle = pt.baseT === "A" ? "#10b981" : pt.baseT === "T" ? "#f43f5e" : pt.baseT === "G" ? "#f59e0b" : "#0ea5e9";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.yt, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = ctx.strokeStyle;
          ctx.font = "bold 6px monospace";
          ctx.fillText(pt.baseT, pt.x - 2.5, pt.yt + 2);

          // Bottom Bead
          ctx.fillStyle = "#060a12";
          ctx.strokeStyle = pt.baseB === "A" ? "#10b981" : pt.baseB === "T" ? "#f43f5e" : pt.baseB === "G" ? "#f59e0b" : "#0ea5e9";
          ctx.beginPath();
          ctx.arc(pt.x, pt.yb, 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = ctx.strokeStyle;
          ctx.font = "bold 6px monospace";
          ctx.fillText(pt.baseB, pt.x - 2.5, pt.yb + 2);
        }
      });

      // Callout box with explanations
      ctx.fillStyle = "rgba(13, 16, 35, 0.8)";
      ctx.strokeStyle = "rgba(245, 158, 11, 0.25)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(w * 0.08, h - 85, w * 0.84, 55, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fbbf24";
      ctx.font = "bold 10px font-sans";
      ctx.fillText("▎ REPLIKATIONSMOMENT (DNA SPALTUNG FÜR SYNTHESE)", w * 0.1, h - 68);
      
      ctx.fillStyle = "#94a3b8";
      ctx.font = "10px font-sans";
      ctx.fillText("Das Enzym Helikase bricht die Wasserstoffbrückenbindungen auf, spaltet die Doppelhelix reißverschlussartig und öffnet die Replikationsgabel.", w * 0.1, h - 48);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, [isPlaying, simSpeed, selectedPhase]);

  // Handle speed toggles
  const speedUp = () => setSimSpeed((prev) => Math.min(2.5, prev + 0.3));
  const speedDown = () => setSimSpeed((prev) => Math.max(0.2, prev - 0.3));

  return (
    <div className="bg-cosmic-900/60 border border-cosmic-800 rounded-xl overflow-hidden p-5 space-y-5">
      
      {/* Cellular simulator Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-cosmic-800/60 pb-4">
        <div>
          <span className="p-1 px-2 mb-1.5 inline-block rounded-full bg-rose-500/10 text-rose-300 border border-rose-500/30 text-[9px] uppercase font-bold tracking-wider">
            🔬 BIO-ORGANISCHE ZELL-ENGINE (VIRTUELL)
          </span>
          <h2 className="text-base font-display font-medium text-white tracking-widest uppercase">
            Biophysikalischer Replikator & Transkriptor
          </h2>
          <p className="text-xs text-cosmic-400">
            Simuliere zelluläre Kopiermechanismen in Echtzeit auf molekularer Ebene
          </p>
        </div>

        {/* Phase Selectors */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-cosmic-950 border border-cosmic-800/80 rounded-lg">
          <button
            onClick={() => setSelectedPhase("transcription")}
            className={`px-3 py-1.5 rounded-md text-[10.5px] font-mono font-bold uppercase transition-colors cursor-pointer ${
              selectedPhase === "transcription"
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/35"
                : "text-cosmic-400 hover:text-cosmic-200 border border-transparent"
            }`}
          >
            A ➔ mRNA Transkription
          </button>
          <button
            onClick={() => setSelectedPhase("translation")}
            className={`px-3 py-1.5 rounded-md text-[10.5px] font-mono font-bold uppercase transition-colors cursor-pointer ${
              selectedPhase === "translation"
                ? "bg-rose-500/20 text-rose-400 border border-rose-500/35"
                : "text-cosmic-400 hover:text-cosmic-200 border border-transparent"
            }`}
          >
            B ➔ Ribosom Translation
          </button>
          <button
            onClick={() => setSelectedPhase("replication")}
            className={`px-3 py-1.5 rounded-md text-[10.5px] font-mono font-bold uppercase transition-colors cursor-pointer ${
              selectedPhase === "replication"
                ? "bg-amber-500/20 text-amber-400 border border-amber-500/35"
                : "text-cosmic-400 hover:text-cosmic-200 border border-transparent"
            }`}
          >
            C ➔ Helikase Spaltung
          </button>
        </div>
      </div>

      {/* Main Simulation Viewport container */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
        
        {/* Canvas stage - taking 3/4 cols */}
        <div
          ref={containerRef}
          className="xl:col-span-3 relative h-[330px] rounded-xl border border-cosmic-800 overflow-hidden shadow-2xl flex flex-col justify-between"
        >
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full block cursor-pointer"
          />

          {/* Interface Overlay Controls */}
          <div className="relative z-10 p-4 w-full flex items-center justify-between pointer-events-none mt-auto">
            
            {/* Play controls */}
            <div className="flex items-center gap-2 bg-cosmic-950/80 backdrop-blur-md p-1.5 px-3 rounded-lg border border-cosmic-800 shadow-xl pointer-events-auto">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-1 text-cosmic-200 hover:text-white transition-colors cursor-pointer"
                title={isPlaying ? "Sim Pause" : "Sim Play"}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-emerald-400 animate-pulse" />}
              </button>
              
              <div className="h-4 w-[1px] bg-cosmic-800"></div>

              <button
                onClick={speedDown}
                className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-cosmic-900 border border-cosmic-800 hover:bg-cosmic-800 text-cosmic-300 cursor-pointer"
                title="Verlangsamen"
              >
                Slower
              </button>

              <span className="text-[10px] font-mono text-emerald-400 font-bold min-w-[28px] text-center">
                {simSpeed.toFixed(1)}x
              </span>

              <button
                onClick={speedUp}
                className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-cosmic-900 border border-cosmic-800 hover:bg-cosmic-800 text-cosmic-300 cursor-pointer"
                title="Beschleunigen"
              >
                Faster
              </button>
            </div>

            <div className="bg-cosmic-950/75 backdrop-blur-md p-1.5 px-3 rounded-lg border border-cosmic-800/70 text-[9.5px] font-mono text-cosmic-300 select-none">
              ⚡ AKTIVER ZUSTAND: <span className="text-white font-bold">{isPlaying ? "SIMULIEREND" : "PAUSIERT"}</span>
            </div>

          </div>
        </div>

        {/* Diagnostic HUD Panel - taking 1/4 cols */}
        <div className="bg-cosmic-950/70 rounded-xl p-4 border border-cosmic-800 space-y-4 text-left flex flex-col justify-between h-[330px]">
          <div className="space-y-3.5">
            <div className="flex items-center gap-1.5 border-b border-cosmic-800 pb-2">
              <Cpu className="w-4 h-4 text-rose-450" />
              <span className="text-[10.5px] font-mono text-white font-bold tracking-wider uppercase">
                MOLEKULARE METRIKEN
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <span className="text-[9px] font-mono text-cosmic-400 block uppercase">
                  TRANSKRIPTIONS-STATUS
                </span>
                <span className="text-[11.5px] font-mono text-emerald-400 font-bold">
                  {selectedPhase === "transcription" ? "ACTIVE_ELONGATION" : "STANDBY"}
                </span>
              </div>

              <div>
                <span className="text-[9px] font-mono text-cosmic-400 block uppercase">
                  ACTIVE MATRIX EFFIZIENZ
                </span>
                <span className="text-[11.5px] font-mono text-sky-400 font-bold">
                  99,94% (THERMISCH STABIL)
                </span>
              </div>

              <div>
                <span className="text-[9px] font-mono text-cosmic-400 block uppercase">
                  AKTIVES CODON (TRIAL)
                </span>
                <span className="text-[11.5px] font-mono text-rose-400 font-bold">
                  {selectedPhase === "translation" ? "CCG (PROLIN)" : "AUG (START)"}
                </span>
              </div>

              <div>
                <span className="text-[9px] font-mono text-cosmic-400 block uppercase">
                  REDUNDANZ-VERLUSSAUSGLEICH
                </span>
                <span className="text-[11px] font-mono text-amber-400 font-bold">
                  Erhöhte Hitze-Toleranz (XOR)
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-cosmic-800/80 text-[10px] text-cosmic-400 leading-relaxed font-sans">
            <p className="flex items-start gap-1">
              <Info className="w-3.5 h-3.5 text-cosmic-500 shrink-0 mt-0.5" />
              <span>
                Wie in realen Zellen wird das Triff-Verhältnis durch komplementäre Watson-Crick Bindungen (A-T / G-C) absolut präzise gehalten.
              </span>
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
