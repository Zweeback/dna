/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Oligo, analyzeSequence } from "../dna_utils";
import { Info, Terminal, AlertTriangle, ShieldCheck, HelpCircle } from "lucide-react";
import { motion } from "motion/react";
import { DNAHelix2D } from "./DNAHelix2D";

interface DNAPoolProps {
  originalOligos: Oligo[];
  activePool: Oligo[];
  selectedOligo: Oligo | null;
  setSelectedOligo: (o: Oligo | null) => void;
  lossRate: number;
}

export function DNAPool({
  originalOligos,
  activePool,
  selectedOligo,
  setSelectedOligo,
  lossRate,
}: DNAPoolProps) {
  // Map active pool oligos by ID
  const activeIds = new Set(activePool.map((o) => o.id));
  const activeOligosMap = new Map(activePool.map((o) => [o.id, o]));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Interactive Solution Tube/Pool Container */}
      <div className="lg:col-span-2 bg-cosmic-900/60 border border-cosmic-800 rounded-xl p-5 flex flex-col h-[520px]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex flex-col">
            <h3 className="text-sm font-display font-semibold text-white tracking-wider">
              INTERAKTIVER DNA-POOL ("DNA-SUPPE")
            </h3>
            <span className="text-[11px] text-cosmic-300">
              Klicke ein Oligo-Fragment an, um den biochemischen Zustand zu analysieren
            </span>
          </div>
          <span className="px-2.5 py-1 text-[10px] font-mono rounded bg-cosmic-800 text-cosmic-300 border border-cosmic-700">
            STRÄNGE: {activePool.length} / {originalOligos.length} ALIVE
          </span>
        </div>

        {/* Floating Particles Area */}
        <div className="relative flex-grow bg-cosmic-950/70 border border-cosmic-800 rounded-lg overflow-hidden flex flex-col justify-between">
          {/* Subtle grid pattern background */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(124,136,255,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(124,136,255,0.03)_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />

          {originalOligos.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center text-cosmic-400">
              <div className="w-12 h-12 rounded-full border border-dashed border-cosmic-600 flex items-center justify-center mb-3 text-cosmic-400 animate-pulse">
                🧬
              </div>
              <p className="text-sm font-medium text-cosmic-300">Wasser lösungsklar...</p>
              <p className="text-xs text-cosmic-400 mt-1 max-w-xs">
                Drücke oben auf "Synthetisieren", um digitale Daten in ein DNA-Moleküle-Fläschchen einzufüllen.
              </p>
            </div>
          ) : (
            <div className="absolute inset-0 p-4 scrollbar-thin overflow-y-auto">
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                {originalOligos.map((oligo, idx) => {
                  const wasLost = !activeIds.has(oligo.id);
                  const simulatedOligo = activeOligosMap.get(oligo.id);
                  const numMutations = simulatedOligo?.mutatedAt?.length ?? 0;
                  const isSelected = selectedOligo?.id === oligo.id;

                  // Determine colored state
                  let bgBorderCls = "border-cosmic-700/80 bg-cosmic-800/20 text-cosmic-400 hover:border-cosmic-500/60";
                  let badgeText = `Oligo #${idx}`;
                  let statusPulse = "";

                  if (wasLost) {
                    bgBorderCls = "border-cosmic-800/40 bg-cosmic-950/30 text-cosmic-600 line-through cursor-not-allowed opacity-40";
                    badgeText = `LOST #${idx}`;
                  } else if (oligo.isXORParity) {
                    if (numMutations > 0) {
                      bgBorderCls = "border-amber-500/40 bg-amber-500/10 text-amber-300 hover:border-amber-400";
                    } else {
                      bgBorderCls = "border-violet-500/40 bg-violet-500/10 text-violet-300 hover:border-violet-400";
                    }
                    badgeText = `PARITY ${idx - (originalOligos.length - Math.ceil(originalOligos.length / 5))}`;
                  } else if (numMutations > 0) {
                    bgBorderCls = "border-rose-500/40 bg-rose-500/10 text-rose-300 hover:border-rose-400";
                    statusPulse = "animate-ping";
                  } else {
                    bgBorderCls = "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400";
                  }

                  if (isSelected && !wasLost) {
                    bgBorderCls += " ring-2 ring-cosmic-550 ring-offset-2 ring-offset-cosmic-950";
                  }

                  return (
                    <motion.button
                      key={oligo.id}
                      disabled={wasLost}
                      onClick={() => setSelectedOligo(simulatedOligo || null)}
                      whileHover={{ scale: wasLost ? 1 : 1.05 }}
                      whileTap={{ scale: wasLost ? 1 : 0.95 }}
                      className={`relative p-2 rounded-lg border text-center flex flex-col justify-between items-center cursor-pointer transition-all h-20 shadow-lg ${bgBorderCls}`}
                    >
                      {/* Top indicator micro-badge */}
                      {numMutations > 0 && !wasLost && (
                        <span className="absolute -top-1.5 -right-1.5 flex h-3 w-3">
                          <span className={`absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75 ${statusPulse}`}></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500 text-[8px] font-bold text-white items-center justify-center">
                            {numMutations}
                          </span>
                        </span>
                      )}

                      <span className="text-[9px] font-mono uppercase tracking-wider block leading-none truncate w-full">
                        {oligo.isXORParity ? "🟪 Parität" : "🟦 Daten"}
                      </span>

                      {/* Strand Icon or graphic */}
                      <span className="text-lg my-1 select-none">
                        {wasLost ? "🏜️" : oligo.isXORParity ? "⛓️" : "🧬"}
                      </span>

                      <span className="text-[10px] font-mono leading-none font-semibold block">
                        #{oligo.logicalIndex}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Solution metrics footer */}
          <div className="p-3 bg-cosmic-900 border-t border-cosmic-800 text-[11px] text-cosmic-300 flex justify-between items-center mt-auto font-mono">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Gesund
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400"></span> Mutiert
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-violet-400"></span> XOR Parity
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cosmic-700"></span> Gelöscht / Verloren
            </span>
          </div>
        </div>
      </div>

      {/* Selected Oligo Forensic Panel */}
      <div className="bg-cosmic-900/60 border border-cosmic-800 rounded-xl p-5 flex flex-col h-[520px]">
        <h3 className="text-sm font-display font-semibold text-white tracking-wider mb-3">
          FRAGMENT-ANALYSE (FORENSIK)
        </h3>

        {!selectedOligo ? (
          <div className="flex-grow border border-dashed border-cosmic-800 rounded-lg flex flex-col items-center justify-center p-6 text-center text-cosmic-400">
            <Terminal className="w-10 h-10 mb-2 opacity-60" />
            <p className="text-xs">Kein Fragment ausgewählt</p>
            <p className="text-[10px] text-cosmic-400 mt-1">
              Klicke links auf ein biologisch aktives Oligo, um dessen Codestruktur zu untersuchen.
            </p>
          </div>
        ) : (
          <div className="flex-grow overflow-y-auto text-xs space-y-4">
            {/* Header info */}
            <div className="p-3 bg-cosmic-950/40 border border-cosmic-800 rounded-lg shadow-inner">
              <div className="flex justify-between items-center mb-1">
                <span className="font-mono font-bold text-cosmic-300">
                  {selectedOligo.isXORParity ? "XOR PARITÄTS-OLIGO" : `DATA OLIGO #${selectedOligo.logicalIndex}`}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-mono ${
                  selectedOligo.isXORParity ? "bg-violet-500/20 text-violet-300" : "bg-emerald-500/20 text-emerald-300"
                }`}>
                  {selectedOligo.isXORParity ? "Parität" : "Daten"}
                </span>
              </div>
              <p className="text-[11px] text-cosmic-300 font-mono">
                Logischer Index: {selectedOligo.logicalIndex} (Trit: {selectedOligo.logicalIndex.toString(3)})
              </p>
            </div>

            {/* Gorgeous 2D Double Helix View */}
            <DNAHelix2D 
              sequence={selectedOligo.sequence} 
              mutatedAt={selectedOligo.mutatedAt} 
              isXORParity={selectedOligo.isXORParity} 
            />

            {/* Sequence and mutation inspect */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-cosmic-300 block">DNA SEQUENZ (BIO-STRAND)</span>
              <div className="p-3 bg-cosmic-950 font-mono text-sm tracking-widest break-all rounded-lg border border-cosmic-800/80 select-all relative overflow-hidden">
                {selectedOligo.sequence.split("").map((char, index) => {
                  const isMutated = selectedOligo.mutatedAt?.includes(index);
                  return (
                    <span
                      key={index}
                      className={`inline-block font-bold ${
                        isMutated 
                          ? "bg-rose-500/30 text-rose-300 border-b-2 border-rose-500 animate-pulse" 
                          : "text-cosmic-100"
                      }`}
                      title={isMutated ? `Mutiert an Position ${index}` : undefined}
                    >
                      {char}
                    </span>
                  );
                })}
              </div>
              {selectedOligo.mutatedAt && selectedOligo.mutatedAt.length > 0 && (
                <p className="text-[10px] text-rose-400 flex items-center gap-1 mt-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Gefahr: {selectedOligo.mutatedAt.length} mutierte Base(n) detektiert.
                </p>
              )}
            </div>

            {/* Logical properties */}
            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="p-2 bg-cosmic-950/30 rounded border border-cosmic-800">
                <span className="text-[9px] text-cosmic-400 block uppercase">GC-Gehalt</span>
                <span className="font-bold">{selectedOligo.gcContent}%</span>
              </div>
              <div className="p-2 bg-cosmic-950/30 rounded border border-cosmic-800">
                <span className="text-[9px] text-cosmic-400 block uppercase">Prüfsumme (CRC-8)</span>
                <span className={`font-bold ${
                  selectedOligo.crcPassed === undefined 
                    ? "text-cosmic-300" 
                    : selectedOligo.crcPassed 
                      ? "text-emerald-400" 
                      : "text-rose-400"
                }`}>
                  {selectedOligo.crcPassed === undefined ? "AUSSTEHEND" : selectedOligo.crcPassed ? "KORREKT (VALID)" : "BESCHÄDIGT"}
                </span>
              </div>
            </div>

            {/* Byte interpretation */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-cosmic-300 block">Nutzdaten (Original Hex / Dez)</span>
              <div className="p-2 bg-cosmic-950/50 border border-cosmic-800 rounded-lg max-h-24 overflow-y-auto">
                <table className="w-full text-[10px] font-mono whitespace-nowrap">
                  <thead>
                    <tr className="text-cosmic-400 border-b border-cosmic-850">
                      <th className="pb-1 text-left">Offset</th>
                      <th className="pb-1 text-left">Byte (Dez)</th>
                      <th className="pb-1 text-left">Zeichen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOligo.rawBytes.map((byte, idx) => (
                      <tr key={idx} className="border-b border-cosmic-850/40 last:border-0 hover:bg-cosmic-800/20">
                        <td className="py-1 text-cosmic-400">+{idx}b</td>
                        <td className="py-1 font-semibold text-cosmic-100">
                          {byte.toString().padStart(3, "0")} (0x{byte.toString(16).toUpperCase().padStart(2, "0")})
                        </td>
                        <td className="py-1 text-emerald-400">
                          {byte >= 32 && byte <= 126 ? String.fromCharCode(byte) : "•"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Trinary decomposition */}
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-cosmic-300 block">Trit-Sequenz (Zustandsfolge)</span>
              <div className="p-2 bg-cosmic-950/20 border border-cosmic-800 rounded-lg break-all font-mono text-[10px] text-cosmic-100 flex flex-wrap gap-0.5 max-h-20 overflow-y-auto">
                {selectedOligo.trits.map((trit, index) => {
                  let cls = "text-emerald-300";
                  if (index >= 6 && index < selectedOligo.trits.length - 6) cls = "text-violet-300";
                  if (index >= selectedOligo.trits.length - 6) cls = "text-amber-300 font-bold";
                  return (
                    <span key={index} className={`${cls}`} title={`Oligo Index Trit # ${index}`}>
                      {trit}
                    </span>
                  );
                })}
              </div>
              <p className="text-[9px] text-cosmic-400 leading-none">
                Farben: <span className="text-emerald-300 font-bold">Index (0-5)</span> | <span className="text-violet-300 font-bold">Nutzdaten</span> | <span className="text-amber-300 font-bold">Parität (Letzten 6)</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
