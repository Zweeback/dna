/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Library, 
  Search, 
  Save, 
  FileText, 
  CheckCircle2, 
  Target,
  FlaskConical,
  Database
} from "lucide-react";

interface ResearchEntry {
  id: string;
  source: string;
  finding: string;
  bountyMatch: string;
  status: "DRAFT" | "VALIDATED";
}

export function DortmundResearchHub() {
  const [entries, setEntries] = useState<ResearchEntry[]>([]);
  const [finding, setFinding] = useState("");

  const handleSave = () => {
    if (!finding) return;
    const newEntry: ResearchEntry = {
      id: Date.now().toString(),
      source: "Stadt- und Landesbibliothek Dortmund",
      finding: finding,
      bountyMatch: "Unassigned", // Placeholder for dynamic matching
      status: "DRAFT"
    };
    setEntries([newEntry, ...entries]);
    setFinding("");
  };

  return (
    <div className="bg-cosmic-900/60 border border-cosmic-800 rounded-xl overflow-hidden p-5 space-y-6">
      
      <div className="border-b border-cosmic-800/60 pb-5">
        <span className="p-1 px-2.5 mb-1.5 inline-block rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[10px] uppercase font-bold tracking-widest leading-none">
          📍 DORTMUND RESEARCH HUB (OFFLINE-VALIDATOR)
        </span>
        <h2 className="text-lg font-display font-medium text-white tracking-widest uppercase">
          Digitale Erfassung für physische Recherche
        </h2>
        <p className="text-xs text-cosmic-400 mt-1">
          Nutze dieses Dashboard während deiner Arbeit in der Stadt- und Landesbibliothek, um wissenschaftliche Funde direkt zu strukturieren.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Research Input */}
        <div className="bg-cosmic-950/40 p-4 rounded-xl border border-cosmic-800">
          <div className="flex items-center gap-2 mb-3">
            <Library className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-bold text-white uppercase">Recherche-Eingabe</h3>
          </div>
          <textarea
            value={finding}
            onChange={(e) => setFinding(e.target.value)}
            className="w-full h-32 bg-cosmic-950 border border-cosmic-700 rounded-lg p-3 text-xs text-cosmic-200 placeholder-cosmic-600 focus:outline-none focus:border-sky-500/50"
            placeholder="Halte hier deine Erkenntnisse aus der Bibliothek fest..."
          />
          <button 
            onClick={handleSave}
            className="mt-3 w-full flex items-center justify-center gap-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold py-2 rounded-lg transition-colors"
          >
            <Save className="w-3 h-3" /> Fund speichern
          </button>
        </div>

        {/* Entries List */}
        <div className="bg-cosmic-950/40 p-4 rounded-xl border border-cosmic-800 space-y-3">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold text-white uppercase">Deine Ergebnisse</h3>
          </div>
          
          {entries.length === 0 ? (
            <div className="text-[10px] text-cosmic-500 text-center py-6">Noch keine Funde erfasst.</div>
          ) : (
            <div className="space-y-2">
              {entries.map(entry => (
                <div key={entry.id} className="bg-cosmic-900 border border-cosmic-700 p-3 rounded-lg flex items-start gap-2">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500 mt-0.5" />
                  <p className="text-[10px] text-cosmic-200">{entry.finding}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
