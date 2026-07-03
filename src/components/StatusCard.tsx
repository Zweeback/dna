/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Gauge, Flame, FileJson, AlertTriangle, ShieldCheck } from "lucide-react";
import { Oligo } from "../dna_utils";

interface StatusCardProps {
  originalOligos: Oligo[];
  activePool: Oligo[];
  reconstructionSuccess: boolean | null;
}

export function StatusCard({ originalOligos, activePool, reconstructionSuccess }: StatusCardProps) {
  // Compute overall stats
  const totalOligos = originalOligos.length;
  const parityOligos = originalOligos.filter(o => o.isXORParity).length;
  const dataOligos = totalOligos - parityOligos;
  
  // Calculate raw nucleotides and GC
  let totalBases = 0;
  let totalGCBases = 0;
  let hasHomopolymerViolation = false;

  for (const o of originalOligos) {
    totalBases += o.sequence.length;
    if (o.hasHomopolymers) {
      hasHomopolymerViolation = true;
    }
    for (let i = 0; i < o.sequence.length; i++) {
      if (o.sequence[i] === "G" || o.sequence[i] === "C") {
        totalGCBases++;
      }
    }
  }

  const averageGC = totalBases > 0 ? Math.round((totalGCBases / totalBases) * 100) : 0;
  
  // Logical Density
  // Standard Goldman mapping yields log3(4) ~ 1.58 bits/base of data max if strictly no repeats.
  // With overhead from headers + parities, it's lower.
  const logicalDensity = totalBases > 0 
    ? ((dataOligos * 8 * 8) / totalBases).toFixed(2) // 8 payload bytes per oligo, 8 bits/byte
    : "0.00";

  // Check GC Status
  const getGCColor = (gc: number) => {
    if (gc >= 40 && gc <= 60) return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    if (gc >= 30 && gc <= 70) return "text-amber-400 bg-amber-500/10 border-amber-500/20";
    return "text-rose-400 bg-rose-500/10 border-rose-500/20";
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* GC-Content Box */}
      <div className={`p-4 rounded-xl border flex flex-col justify-between transition-colors ${totalOligos > 0 ? getGCColor(averageGC) : "border-cosmic-800 bg-cosmic-900/40 text-cosmic-300"}`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono font-medium tracking-wider">Ø GC-GEHALT</span>
          <Gauge className="w-4 h-4 opacity-75" />
        </div>
        <div>
          <div className="text-2xl font-display font-bold">
            {totalOligos > 0 ? `${averageGC}%` : "—"}
          </div>
          <p className="text-[11px] opacity-80 mt-1">
            {averageGC >= 40 && averageGC <= 60 
              ? "Optimaler GC-Bereich für stabile Synthese." 
              : totalOligos > 0 ? "Warnung: GC-Bereich erhöht Fehlerrate." : "Noch keine Sequenz generiert."}
          </p>
        </div>
      </div>

      {/* Homopolymers Box */}
      <div className={`p-4 rounded-xl border flex flex-col justify-between ${
        totalOligos > 0 
          ? hasHomopolymerViolation 
            ? "border-rose-500/20 bg-rose-500/5 text-rose-400" 
            : "border-emerald-500/20 bg-emerald-500/5 text-emerald-400"
          : "border-cosmic-800 bg-cosmic-900/40 text-cosmic-300"
      }`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono font-medium tracking-wider">HOMOPOLYMERE</span>
          {hasHomopolymerViolation ? <AlertTriangle className="w-4 h-4" /> : <ShieldCheck className="w-4 h-4" />}
        </div>
        <div>
          <div className="text-2xl font-display font-bold">
            {totalOligos > 0 ? (hasHomopolymerViolation ? "Verletzt (>2)" : "Keine (Max 2)") : "—"}
          </div>
          <p className="text-[11px] opacity-80 mt-1">
            {hasHomopolymerViolation 
              ? "Synthese blockiert durch homopolymere Wiederholungen." 
              : totalOligos > 0 ? "Mealy-Maschine filtert Basen-Wiederholungen perfekt." : "Noch keine Sequenz generiert."}
          </p>
        </div>
      </div>

      {/* Code Density Box */}
      <div className="p-4 rounded-xl border border-cosmic-800 bg-cosmic-900/40 text-cosmic-100 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-cosmic-300 font-mono font-medium tracking-wider">DOD-DICHTE (DENSITY)</span>
          <Flame className="w-4 h-4 text-violet-400" />
        </div>
        <div>
          <div className="text-2xl font-display font-medium text-white">
            {totalOligos > 0 ? `${logicalDensity} bit/nt` : "—"}
          </div>
          <p className="text-[11px] text-cosmic-300 mt-1">
            {totalOligos > 0 ? "Informationsdichte unter Einbeziehung von Indizes & Paritäten." : "Noch keine Daten vorhanden."}
          </p>
        </div>
      </div>

      {/* Recovery Status Box */}
      <div className={`p-4 rounded-xl border flex flex-col justify-between ${
        reconstructionSuccess === null 
          ? "border-cosmic-800 bg-cosmic-900/40 text-cosmic-300"
          : reconstructionSuccess 
            ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400" 
            : "border-rose-500/20 bg-rose-500/5 text-rose-400"
      }`}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono font-medium tracking-wider">REKONSTRUKTION</span>
          <FileJson className="w-4 h-4 opacity-75" />
        </div>
        <div>
          <div className="text-2xl font-display font-bold">
            {reconstructionSuccess === null ? "AUSSTEHEND" : reconstructionSuccess ? "100% ERFOLGREICH" : "FEHLGESCHLAGEN"}
          </div>
          <p className="text-[11px] opacity-80 mt-1">
            {reconstructionSuccess === null 
              ? "Auf Sequenzierung im Pool warten."
              : reconstructionSuccess 
                ? "Daten verlustfrei aus der DNA-Suppe rekonstruiert." 
                : "Zu hoher Fragmentverlust oder Datenschaden."}
          </p>
        </div>
      </div>
    </div>
  );
}
