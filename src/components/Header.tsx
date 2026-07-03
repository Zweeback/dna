/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Dna, Activity, ShieldAlert } from "lucide-react";

export function Header() {
  return (
    <header className="py-6 px-8 border-b border-cosmic-800 bg-cosmic-900/40 backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-cosmic-500/20 rounded-xl border border-cosmic-500/30 text-cosmic-400 animate-pulse">
          <Dna className="w-8 h-8" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-display font-bold tracking-tight text-white">
              DNA Matrix
            </h1>
            <span className="px-2 py-0.5 text-xs font-mono rounded bg-cosmic-500/20 text-cosmic-300 border border-cosmic-500/30">
              v0.5
            </span>
          </div>
          <p className="text-sm text-cosmic-300">
            Synthese, Fehlerkorrektur und Dekodierung digitaler Daten in DNA-Sequenzen
          </p>
        </div>
      </div>
      <div className="flex items-center gap-4 text-xs font-mono text-cosmic-300">
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cosmic-800/40 border border-cosmic-700">
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          <span>Biologische Filter: AKTIV</span>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cosmic-800/40 border border-cosmic-700">
          <ShieldAlert className="w-3.5 h-3.5 text-blue-400" />
          <span>Mealy-Zustandsregler: JA</span>
        </div>
      </div>
    </header>
  );
}
