/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  BrainCircuit, 
  Database, 
  Timer, 
  Rocket, 
  ShieldAlert, 
  Scale,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Workflow
} from "lucide-react";

export function MasterPlanRecap() {
  return (
    <div className="bg-cosmic-900/60 border border-cosmic-800 rounded-xl overflow-hidden p-5 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start gap-4 border-b border-cosmic-800/60 pb-5">
        <div>
          <span className="p-1 px-2.5 mb-1.5 inline-block rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[10px] uppercase font-bold tracking-widest leading-none">
            🧠 EXECUTIVE SUMMARY & REALITY CHECK
          </span>
          <h2 className="text-lg font-display font-medium text-white tracking-widest uppercase">
            Der "Zapier für Biotech" Masterplan
          </h2>
          <p className="text-xs text-cosmic-400 max-w-3xl mt-1 leading-relaxed">
            Kritische Rekapitulation des adaptierten Modells, Aufwandsabschätzung und Vorstellung des finalen, skalierbaren Produkts.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Kritische Rekapitulation */}
        <div className="bg-cosmic-950/40 border border-cosmic-800 rounded-xl p-4 space-y-4">
          <div className="flex items-center gap-2 border-b border-cosmic-800/80 pb-2">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <h3 className="text-xs font-mono font-bold text-white uppercase">
              1. Kritische Rekapitulation & Strategischer Vorteil
            </h3>
          </div>
          <ul className="space-y-3 text-[11px] text-cosmic-300 font-sans leading-relaxed">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
              <span><b>Was genial ist:</b> Die Idee, nicht _eine_ spezifische Lösung zu bauen, sondern eine <i>grafische Baukasten-Middleware</i> für Forscher bereitzustellen. Das eliminiert das Risiko, sich in einer nutzlosen Nische festzufahren.</span>
            </li>
            <li className="flex items-start gap-2">
              <Lightbulb className="w-3.5 h-3.5 text-sky-400 mt-0.5 shrink-0" />
              <span><b>Der Dortmund-Hub (Dein Vorteil):</b> Mit deinem Zugang zur Stadt- und Landesbibliothek Dortmund hast du ein physisches R&D-Zentrum. Wir nutzen diesen Offline-Vorteil für tiefe Validierung und wissenschaftliche Literaturrecherche, die APIs übersehen.</span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
              <span><b>Die größte Gefahr:</b> Der Versuch, eine eigene biochemische Simulations-Engine von Grund auf neu zu programmieren. Das würde Jahrzehnte und Milliarden an R&D-Kosten verschlingen.</span>
            </li>
          </ul>
        </div>

        {/* Datenquellen & Ressourcen */}
        <div className="bg-cosmic-950/40 border border-cosmic-800 rounded-xl p-4 space-y-4">
          <div className="flex items-center gap-2 border-b border-cosmic-800/80 pb-2">
            <Database className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-mono font-bold text-white uppercase">
              2. Ressourcendatenquellen (Woher kommen die Daten?)
            </h3>
          </div>
          <p className="text-[10px] text-cosmic-400 mb-2">Um das Tool mit Leben zu füllen, klinken wir uns über offene APIs in diese globalen Schwergewichte ein:</p>
          <div className="space-y-2">
            <div className="bg-cosmic-900/50 border border-cosmic-700 p-2 rounded flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-sky-300 block">Google AlphaFold DB & ESMFold</span>
                <span className="text-[9px] text-cosmic-400">Für die 3D-Proteinfaltungsvorhersage</span>
              </div>
              <span className="text-[8px] bg-sky-900/50 text-sky-400 px-1.5 py-0.5 rounded border border-sky-500/30">API FREE</span>
            </div>
            <div className="bg-cosmic-900/50 border border-cosmic-700 p-2 rounded flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-sky-300 block">NCBI GenBank / PDB</span>
                <span className="text-[9px] text-cosmic-400">Der globale Standard für genetische Sequenzen</span>
              </div>
              <span className="text-[8px] bg-sky-900/50 text-sky-400 px-1.5 py-0.5 rounded border border-sky-500/30">PUBLIC</span>
            </div>
            <div className="bg-cosmic-900/50 border border-cosmic-700 p-2 rounded flex justify-between items-center">
              <div>
                <span className="text-[10px] font-bold text-sky-300 block">CRISPR Open-Source Datasets</span>
                <span className="text-[9px] text-cosmic-400">Für die Off-Target-Mutationsraten-Vorhersage</span>
              </div>
              <span className="text-[8px] bg-sky-900/50 text-sky-400 px-1.5 py-0.5 rounded border border-sky-500/30">PUBLIC</span>
            </div>
          </div>
        </div>

      </div>

      {/* Aufwandsabschätzung (Timeline) */}
      <div className="bg-cosmic-950/40 border border-cosmic-800 rounded-xl p-4 space-y-4">
        <div className="flex items-center gap-2 border-b border-cosmic-800/80 pb-2">
          <Timer className="w-4 h-4 text-amber-400" />
          <h3 className="text-xs font-mono font-bold text-white uppercase">
            3. Aufwandsabschätzung (MVP vs. Scale)
          </h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border border-cosmic-700 bg-cosmic-900/30 rounded-lg p-3 space-y-2">
            <span className="text-[9px] font-mono text-amber-500 font-bold uppercase">Phase 1: Das UI-Gateway</span>
            <h4 className="text-[11px] font-bold text-white uppercase">Leichter Aufwand (3-6 Monate)</h4>
            <p className="text-[10px] text-cosmic-300">
              Bau der grafischen Node-Oberfläche (wie Figma/Zapier, aber für Biotech). Anbindung von 3-4 kostenlosen Drittanbieter-APIs.
              <br/><span className="text-amber-400 font-semibold mt-1 block">Benötigt: 2-3 Fullstack-Devs.</span>
            </p>
          </div>
          
          <div className="border border-cosmic-700 bg-cosmic-900/30 rounded-lg p-3 space-y-2">
            <span className="text-[9px] font-mono text-emerald-500 font-bold uppercase">Phase 2: Eigene ML-Modelle</span>
            <h4 className="text-[11px] font-bold text-white uppercase">Mittlerer Aufwand (6-12 Monate)</h4>
            <p className="text-[10px] text-cosmic-300">
              Training eigener kleinerer KI-Modelle auf Basis offener Datenströme, um Vorschläge / Auto-Korrektur in der UI anzubieten.
              <br/><span className="text-emerald-400 font-semibold mt-1 block">Benötigt: + AI Engineer.</span>
            </p>
          </div>

          <div className="border border-cosmic-700 bg-cosmic-900/30 rounded-lg p-3 space-y-2">
            <span className="text-[9px] font-mono text-rose-500 font-bold uppercase">Phase 3: Regulatory & Enterprise</span>
            <h4 className="text-[11px] font-bold text-white uppercase">Hoher Aufwand (1-2 Jahre)</h4>
            <p className="text-[10px] text-cosmic-300">
              HIPAA/GDPR-Zertifizierungen für echte Patientendaten. Sichere Enterprise-Silos für Big Pharma.
              <br/><span className="text-rose-400 font-semibold mt-1 block">Benötigt: Legal Team & SecOps.</span>
            </p>
          </div>
        </div>
      </div>

      {/* Das skalierbare Ergebnis */}
      <div className="bg-indigo-950/20 border-2 border-indigo-500/40 rounded-xl p-5 space-y-4">
        <div className="flex items-center gap-2 border-b border-indigo-500/30 pb-3">
          <Rocket className="w-5 h-5 text-indigo-400" />
          <h3 className="text-sm font-mono font-bold text-white uppercase">
            Das skalierbare Ergebnis: "BioNode" – Marktplatz & Middleware
          </h3>
        </div>

        <p className="text-xs text-indigo-200 leading-relaxed max-w-4xl">
          Das neu-adoptierte Endprodukt ist weder eine Hardware-Firma noch eine unfassbar komplexe, von uns erdachte Biologie-KI. 
          Das Endprodukt ist ein <b>Projektmanagement- und Automatisierungstool für die Forschung</b>.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
          <div className="bg-cosmic-950/60 p-3 rounded-lg border border-indigo-500/20">
            <div className="flex items-center gap-2 mb-2">
              <Workflow className="w-4 h-4 text-emerald-400" />
              <span className="text-[11px] font-bold text-emerald-100 uppercase">1. Der grafische Workflow-Builder</span>
            </div>
            <p className="text-[10px] text-cosmic-300">
              Ein simpler Drag-and-Drop Editor. Ein Forscher zieht Blöcke zusammen: "DNA einlesen" ➔ "Mit GenBank abgleichen" ➔ "CRISPR-Schnittpunkte via KI vorhersagen" ➔ "Report an Labor drucken". Wir monetarisieren die Ausführung (Compute/API-Calls).
            </p>
          </div>

          <div className="bg-cosmic-950/60 p-3 rounded-lg border border-indigo-500/20">
            <div className="flex items-center gap-2 mb-2">
              <Scale className="w-4 h-4 text-amber-400" />
              <span className="text-[11px] font-bold text-amber-100 uppercase">2. Das Bounty-Marktplatz-Modell</span>
            </div>
            <p className="text-[10px] text-cosmic-300">
              Pharmafirmen posten anonyme Probleme ("Wir brauchen einen Vektor für X"). Freelance-Bioinformatiker nutzen <i>unsere</i> Plattform, um die Lösung zusammenzuklicken. Wir kassieren bei erfolgreicher Vermittlung (Bounty-Match) eine Transaktionsgebühr (10-20% B2B).
            </p>
          </div>
        </div>

        <div className="pt-2">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 px-3 py-1.5 rounded-md">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-mono font-bold text-indigo-300">FAZIT: B2B Middleware-SaaS. Null Hardware-Kosten. Unendliche Skalierbarkeit über Drittanbieter-APIs.</span>
          </div>
        </div>

      </div>

    </div>
  );
}
