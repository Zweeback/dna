/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Terminal, Shield, RefreshCw, CheckCircle2, XCircle } from "lucide-react";

interface ConsoleProps {
  logs: string[];
  decodedText: string;
  success: boolean | null;
}

export function Console({ logs, decodedText, success }: ConsoleProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Log Console Output */}
      <div className="lg:col-span-2 bg-cosmic-900/60 border border-cosmic-800 rounded-xl p-5 flex flex-col h-80">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-display font-semibold text-white tracking-wider flex items-center gap-2">
            BIO-INFORMATISCHER SEQUENZIER-LOG
          </h3>
          <span className="text-[10px] font-mono text-cosmic-400">
            SYSTEM-TRACE ACTIVE
          </span>
        </div>

        <div className="flex-grow bg-cosmic-950/85 border border-cosmic-800 rounded-lg p-3 overflow-y-auto font-mono text-xs text-cosmic-300 space-y-2 scrollbar-thin">
          {logs.length === 0 ? (
            <div className="h-full flex items-center justify-center text-cosmic-500 text-center text-[11px] p-4">
              <Terminal className="w-8 h-8 mb-1.5 opacity-40 mx-auto" />
              Keine Sequenzier-Aufzeichnungen vorhanden.<br />
              Warten auf Synthese und anschließenden Klick auf "Sequenzieren & Dekodieren".
            </div>
          ) : (
            logs.map((log, i) => {
              // Custom coloring based on log prefix
              let textCls = "text-cosmic-100";
              if (log.includes("🛑") || log.includes("❌")) textCls = "text-rose-400";
              else if (log.includes("⚠️")) textCls = "text-amber-400 font-semibold";
              else if (log.includes("✅") || log.includes("🎉")) textCls = "text-emerald-400";
              else if (log.includes("🔧")) textCls = "text-violet-400";
              else if (log.includes("System checks")) textCls = "text-cosmic-300 opacity-80 italic";

              return (
                <div key={i} className={`pb-1 border-b border-cosmic-900/50 ${textCls}`}>
                  <span className="text-cosmic-500 mr-2 select-none">[{i.toString().padStart(2, "0")}]</span>
                  <span>{log}</span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Reconstructed data summary */}
      <div className="bg-cosmic-900/60 border border-cosmic-800 rounded-xl p-5 flex flex-col justify-between h-80">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-display font-semibold text-white tracking-wider">
            REKONSTRUIERTE NÜTZDATEN
          </h3>
          <Shield className={`w-4 h-4 ${
            success === null 
              ? "text-cosmic-500" 
              : success 
                ? "text-emerald-400" 
                : "text-rose-400"
          }`} />
        </div>

        <div className="flex-grow my-4 bg-cosmic-950 border border-cosmic-800/80 rounded-lg p-4 flex flex-col justify-between overflow-hidden">
          {success === null ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center text-cosmic-400 p-2">
              <RefreshCw className="w-8 h-8 opacity-40 animate-spin text-cosmic-500 mb-2" />
              <p className="text-xs font-mono">DATEN-AUSGABE LEER</p>
              <p className="text-[10px] text-cosmic-400 mt-1">
                Führe die Sequenzierung aus, um decodierte Ergebnisse zu betrachten.
              </p>
            </div>
          ) : success ? (
            <div className="flex flex-col h-full justify-between">
              <div className="flex items-center gap-2 mb-2 p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[11px] font-mono">
                <CheckCircle2 className="w-4 h-4" />
                <span>INTEGRITÄT BESTÄTIGT: 100% KORREKT</span>
              </div>
              <div className="flex-grow overflow-y-auto text-xs text-cosmic-100 font-medium whitespace-pre-wrap select-all bg-cosmic-900/40 p-2.5 rounded border border-cosmic-850">
                {decodedText}
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full justify-between">
              <div className="flex items-center gap-2 mb-2 p-2 rounded bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[11px] font-mono">
                <XCircle className="w-4 h-4" />
                <span>INTEGRITÄTSFEHLER: DATENSCHADEN</span>
              </div>
              <div className="flex-grow overflow-y-auto text-xs text-rose-300/60 bg-cosmic-900/40 p-2.5 rounded border border-cosmic-850">
                Daten konnten aufgrund von unvollständigen Sequenzfragmenten nicht rekonstruiert werden. Erhöhe die XOR Redundanz oder senke die Mutations/Verlustraten!
              </div>
            </div>
          )}
        </div>

        {/* Specs summary */}
        {success && (
          <div className="text-[10px] font-mono text-emerald-400 bg-emerald-500/5 p-2 rounded border border-emerald-500/15 flex items-center justify-between">
            <span>BIT-RESTORED: 100% Lossless</span>
            <span>ERROR-RECON: OK</span>
          </div>
        )}
      </div>
    </div>
  );
}
