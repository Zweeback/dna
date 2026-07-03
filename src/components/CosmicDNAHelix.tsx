/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { Sparkles, Dna, Rocket, Compass } from "lucide-react";

export function CosmicDNAHelix() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [speed, setSpeed] = useState<number>(1);
  const [showParticles, setShowParticles] = useState<boolean>(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;

    window.addEventListener("resize", handleResize);

    function handleResize() {
      if (!canvas || !canvasRef.current) return;
      width = canvas.width = canvasRef.current.offsetWidth;
      height = canvas.height = canvasRef.current.offsetHeight;
    }

    // Interactive mouse positioning
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetMouseX = (e.clientX - rect.left) - width / 2;
      targetMouseY = (e.clientY - rect.top) - height / 2;
    };

    canvas.addEventListener("mousemove", handleMouseMove);

    // Deep space particles
    const stars: Array<{ x: number; y: number; z: number; size: number; speed: number; alpha: number; label?: string }> = [];
    const numStars = 110;
    const labels = ["A", "C", "G", "T", "0", "1", "0", "2", "1", "0", "A", "T", "C", "G"];

    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: (Math.random() - 0.5) * width * 1.5,
        y: (Math.random() - 0.5) * height * 1.5,
        z: Math.random() * 400 + 50,
        size: Math.random() * 1.6 + 0.4,
        speed: Math.random() * 0.4 + 0.1,
        alpha: Math.random() * 0.6 + 0.2,
        label: Math.random() < 0.12 ? labels[Math.floor(Math.random() * labels.length)] : undefined,
      });
    }

    let angleOffset = 0;

    // Drawing loops
    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Interpolate mouse coordinates smoothly for cinematic sway
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      // Dark space cosmic visual gradient background
      const spaceGrad = ctx.createRadialGradient(
        width / 2 + mouseX * 0.2,
        height / 2 + mouseY * 0.2,
        20,
        width / 2,
        height / 2,
        width * 0.8
      );
      spaceGrad.addColorStop(0, "#0e132e");
      spaceGrad.addColorStop(0.5, "#080a18");
      spaceGrad.addColorStop(1, "#03040a");
      ctx.fillStyle = spaceGrad;
      ctx.fillRect(0, 0, width, height);

      // Draw starry ambient space dust
      if (showParticles) {
        ctx.font = "8px monospace";
        for (let i = 0; i < stars.length; i++) {
          const star = stars[i];

          // Drifting physics
          star.z -= star.speed * speed;
          if (star.z <= 0) {
            star.z = 400;
            star.x = (Math.random() - 0.5) * width * 1.5;
            star.y = (Math.random() - 0.5) * height * 1.5;
          }

          // Projection based on focal length
          const fl = 300;
          const px = (star.x - mouseX * 0.15) * (fl / star.z) + width / 2;
          const py = (star.y - mouseY * 0.15) * (fl / star.z) + height / 2;

          if (px >= 0 && px <= width && py >= 0 && py <= height) {
            const starAlpha = star.alpha * (1 - star.z / 400);
            ctx.fillStyle = `rgba(124, 136, 255, ${starAlpha})`;
            
            if (star.label) {
              ctx.fillText(star.label, px, py);
            } else {
              ctx.beginPath();
              ctx.arc(px, py, star.size * (fl / star.z), 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // Draw 3D Double Helix rotating through cosmic matrix
      angleOffset += 0.012 * speed;
      const numSteps = 24; // Number of base pairs
      const helixRadius = 65;
      const ySpacing = height / (numSteps + 2);

      // Pre-calculate positions
      const nodes: Array<{
        xl: number; yl: number; zl: number;
        xr: number; yr: number; zr: number;
        baseL: string; baseR: string;
        colL: string; colR: string;
      }> = [];

      const baseOptions = ["A", "C", "G", "T"];
      const complementaryBases: Record<string, string> = { A: "T", T: "A", C: "G", G: "C" };
      const baseColors: Record<string, string> = {
        A: "#34d399", // Emerald
        C: "#38bdf8", // Sky
        G: "#fbbf24", // Amber
        T: "#f43f5e", // Rose
      };

      for (let i = 0; i < numSteps; i++) {
        // Helix angle
        const nodeAngle = i * (Math.PI / 6) + angleOffset;
        const currentY = ySpacing * (i + 1.5) + Math.sin(angleOffset + i * 0.1) * 15;

        // X and Z coordinates for 3D rotation
        const xl = Math.sin(nodeAngle) * helixRadius;
        const zl = Math.cos(nodeAngle) * helixRadius;

        const xr = Math.sin(nodeAngle + Math.PI) * helixRadius;
        const zr = Math.cos(nodeAngle + Math.PI) * helixRadius;

        // Pick bases pseudorandomly based on index
        const hashIdx = (i + 3) % 4;
        const baseL = baseOptions[hashIdx];
        const baseR = complementaryBases[baseL];

        nodes.push({
          xl: xl + width / 2 + mouseX * 0.1,
          yl: currentY + mouseY * 0.05,
          zl: zl,
          xr: xr + width / 2 + mouseX * 0.1,
          yr: currentY + mouseY * 0.05,
          zr: zr,
          baseL,
          baseR,
          colL: baseColors[baseL],
          colR: baseColors[baseR],
        });
      }

      // 1. Draw hydrogen bonds (connectors) between backbones first.
      // We sort back-to-front by depth (z) to get correct overlapping depth buffer look!
      nodes.forEach((node) => {
        // Average depth of bond
        const avgZ = (node.zl + node.zr) / 2;
        // Map depth from [-helixRadius, helixRadius] to opacity alpha [0.15, 0.9]
        const depthAlpha = ((avgZ + helixRadius) / (2 * helixRadius)) * 0.65 + 0.2;
        
        ctx.strokeStyle = `rgba(88, 101, 242, ${depthAlpha * 0.35})`;
        ctx.lineWidth = 1.5;

        // Custom base pair dashed connection bonds
        ctx.beginPath();
        ctx.setLineDash([4, 4]);
        ctx.moveTo(node.xl, node.yl);
        ctx.lineTo(node.xr, node.yr);
        ctx.stroke();
        ctx.setLineDash([]);
      });

      // 2. Draw template and complementary backbones.
      // We do this by sketching lines connecting the consecutive left and right node positions respectively.
      ctx.lineWidth = 3.5;
      for (let i = 0; i < nodes.length - 1; i++) {
        const n1 = nodes[i];
        const n2 = nodes[i + 1];

        // Left backbone segment
        const avgZL = (n1.zl + n2.zl) / 2;
        const alphaL = ((avgZL + helixRadius) / (2 * helixRadius)) * 0.55 + 0.25;
        ctx.strokeStyle = `rgba(124, 136, 255, ${alphaL})`;
        ctx.beginPath();
        ctx.moveTo(n1.xl, n1.yl);
        ctx.bezierCurveTo(n1.xl, (n1.yl + n2.yl) / 2, n2.xl, (n1.yl + n2.yl) / 2, n2.xl, n2.yl);
        ctx.stroke();

        // Right backbone segment
        const avgZR = (n1.zr + n2.zr) / 2;
        const alphaR = ((avgZR + helixRadius) / (2 * helixRadius)) * 0.55 + 0.25;
        ctx.strokeStyle = `rgba(90, 95, 172, ${alphaR})`;
        ctx.beginPath();
        ctx.moveTo(n1.xr, n1.yr);
        ctx.bezierCurveTo(n1.xr, (n1.yr + n2.yr) / 2, n2.xr, (n1.yr + n2.yr) / 2, n2.xr, n2.yr);
        ctx.stroke();
      }

      // 3. Draw nucleobase beads (A, C, G, T spheres) on top
      nodes.forEach((node) => {
        // Draw Left Sphere (Template Base)
        const scaleL = ((node.zl + helixRadius) / (2 * helixRadius)) * 5.5 + 4.5;
        const opacityL = ((node.zl + helixRadius) / (2 * helixRadius)) * 0.65 + 0.35;

        ctx.fillStyle = "#070a18";
        ctx.beginPath();
        ctx.arc(node.xl, node.yl, scaleL + 1, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = node.colL;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Fill color based on nucleotide
        ctx.fillStyle = node.colL;
        ctx.font = `bold ${Math.max(7, scaleL + 1.5)}px monospace`;
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";
        ctx.fillText(node.baseL, node.xl, node.yl + 0.5);

        // Draw Right Sphere (Complementary Base)
        const scaleR = ((node.zr + helixRadius) / (2 * helixRadius)) * 5.5 + 4.5;
        const opacityR = ((node.zr + helixRadius) / (2 * helixRadius)) * 0.65 + 0.35;

        ctx.fillStyle = "#070a18";
        ctx.beginPath();
        ctx.arc(node.xr, node.yr, scaleR + 1, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = node.colR;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = node.colR;
        ctx.font = `bold ${Math.max(7, scaleR + 1.5)}px monospace`;
        ctx.textBaseline = "middle";
        ctx.textAlign = "center";
        ctx.fillText(node.baseR, node.xr, node.yr + 0.5);
      });

      // Ambient text HUD metadata layout overlay to look extremely tech-forward
      ctx.fillStyle = "rgba(124, 136, 255, 0.4)";
      ctx.font = "9px monospace";
      ctx.textAlign = "left";
      ctx.fillText(`ROTATION_SPEED: ${speed.toFixed(2)}x`, 24, height - 24);
      ctx.textAlign = "right";
      ctx.fillText("MATRIX_MODEL: TRINARY ROTATION (GOLDMAN 2013)", width - 24, height - 24);

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      canvas.removeEventListener("mousemove", handleMouseMove);
    };
  }, [speed, showParticles]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[320px] md:h-[400px] rounded-2xl border border-cosmic-800/80 overflow-hidden shadow-2xl flex flex-col justify-between"
    >
      {/* Absolute Canvas Background */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full block cursor-crosshair"
      />

      {/* Decorative Interactive HUD Interface Overlays */}
      <div className="relative z-10 p-6 flex flex-col md:flex-row md:items-start justify-between h-full pointer-events-none">
        
        {/* Left Side: Dynamic Concept and stats */}
        <div className="flex flex-col gap-2 max-w-md select-none bg-cosmic-950/75 backdrop-blur-md p-4 rounded-xl border border-cosmic-800/70 p-4 shadow-lg pointer-events-auto">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2 rounded-full bg-cosmic-500/20 text-cosmic-300 border border-cosmic-500/30 text-[10px] uppercase font-bold tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-400 rotate-12" /> ARCHIVIERUNGS-VISIEUR
            </span>
          </div>
          <h2 className="text-lg md:text-xl font-display font-bold text-white tracking-tight">
            Datenkosmos im DNA-Molekül
          </h2>
          <p className="text-[11px] md:text-xs text-cosmic-300 leading-relaxed">
            In der realen Synthese lagern DNA-Probestücke ohne jeglichen Energieverbrauch Jahrtausende im ewigen Eis oder Vakuum. Hier siehst du das schematische Modell eines dichten, rotierenden Datenträgers in Bewegung.
          </p>
          <div className="flex items-center gap-3 mt-1.5 text-[10px] font-mono text-cosmic-300">
            <span className="flex items-center gap-1">
              <Rocket className="w-3.5 h-3.5 text-cosmic-400" /> Vakuumstabil: 100%
            </span>
            <span className="flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-cosmic-400" /> Dichte: Zettabyte-Klasse
            </span>
          </div>
        </div>

        {/* Right Side: Speed controls overlay (made pointer-events-auto so the user can interact) */}
        <div className="flex flex-row md:flex-col gap-2 self-end md:self-auto bg-cosmic-950/75 backdrop-blur-md p-3 rounded-xl border border-cosmic-800/70 p-3 shadow-lg pointer-events-auto">
          <span className="text-[9px] font-mono text-cosmic-400 block uppercase font-bold tracking-wider mb-1">
            SIM-KONTROLLEN
          </span>
          <div className="flex flex-col gap-1.5 w-full">
            <div className="flex items-center gap-1 justify-between">
              <span className="text-[10px] text-cosmic-100 font-mono">DREHRATE:</span>
              <span className="text-[10.5px] font-mono font-bold text-emerald-400">{speed.toFixed(1)}x</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setSpeed((prev) => Math.max(0.2, prev - 0.4))}
                className="px-2 py-0.5 rounded bg-cosmic-800 hover:bg-cosmic-700/80 border border-cosmic-700 text-[10px] font-mono text-cosmic-100 cursor-pointer"
              >
                Slower
              </button>
              <button
                onClick={() => setSpeed((prev) => Math.min(3, prev + 0.4))}
                className="px-2 py-0.5 rounded bg-cosmic-800 hover:bg-cosmic-700/80 border border-cosmic-700 text-[10px] font-mono text-cosmic-100 cursor-pointer"
              >
                Faster
              </button>
            </div>

            <div className="border-t border-cosmic-800/80 my-1"></div>

            <button
              onClick={() => setShowParticles((prev) => !prev)}
              className={`py-1 rounded text-[10px] font-mono w-full transition-colors cursor-pointer border ${
                showParticles
                  ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                  : "bg-cosmic-800 text-cosmic-400 border-cosmic-700 hover:bg-cosmic-700/80"
              }`}
            >
              {showParticles ? "☄️ FEINDRAHT-STAUB: EIN" : "☄️ FEINDRAHT-STAUB: AUS"}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
