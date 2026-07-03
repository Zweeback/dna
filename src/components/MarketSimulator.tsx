/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  BarChart4, 
  Play, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Cpu, 
  Banknote,
  Clock,
  ShieldX,
  Target
} from "lucide-react";

interface SimResult {
  id: string;
  name: string;
  focus: string;
  scores: {
    timeToMarket: number; // 0-100 (higher means faster/better)
    capitalEfficiency: number; // 0-100 (higher means less upfront cost)
    marketReadiness: number; // 0-100 (higher means market is ready to buy)
    profitMargin: number; // 0-100
  };
  verdict: "WINNER" | "RISKY" | "CASHBURNER";
  analysis: string;
}

export function MarketSimulator() {
  const [isSimulating, setIsSimulating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<SimResult[] | null>(null);

  const marketData: SimResult[] = [
    {
      id: "med_saas",
      name: "Präzisions-Therapie Middleware (SaaS)",
      focus: "Software/API für bestehende Labore",
      scores: {
        timeToMarket: 90, // Fast, it's just software
        capitalEfficiency: 95, // High, no physical hardware needed
        marketReadiness: 85, // Labs already pay for software
        profitMargin: 90 // High software margins
      },
      verdict: "WINNER",
      analysis: "Der absolute Gewinner für schnellen Umsatz. Du verkaufst reine Software (Verifikation & Synthese-Routing) an bestehende Labore. Du brauchst keine eigenen Labore, keine Roboter, nur Server. Labore zahlen hohe Summen für fehlerfreie Vorab-Verifikation per API."
    },
    {
      id: "vaccine",
      name: "Impfstoff-Antigen Plattform",
      focus: "B2B Pharma Lizenzen",
      scores: {
        timeToMarket: 70, // Medium, requires pharma compliance
        capitalEfficiency: 80, // Medium/High
        marketReadiness: 90, // Huge demand
        profitMargin: 85
      },
      verdict: "WINNER",
      analysis: "Starkes Geschäftsmodell, fokussiert auf wenige, aber extrem zahlungskräftige Großkunden (Pharmakonzerne). Weniger Einzelkunden, dafür massive Lizenzgebühren."
    },
    {
      id: "dna_storage",
      name: "DNA Kalt-Datenarchiv",
      focus: "Hardware Intensive Cloud Alternative",
      scores: {
        timeToMarket: 20, // Very slow, needs bleeding edge hardware tech
        capitalEfficiency: 10, // Massive cash burn for sequencers/synthesizers
        marketReadiness: 40, // Existing Magnetic Tapes (LTO) are cheaper today
        profitMargin: 50 // High operational running costs
      },
      verdict: "CASHBURNER",
      analysis: "Vorsicht! Wie du richtig vermutet hast, haben Tech-Giganten hier bessere und billigere konventionelle Alternativen. DNA zum Speichern von Daten erfordert massiven Einsatz teurer Hardware (Synthetisierer) und ist aktuell viel zu langsam. Ohne Milliarden-Funding verbrennst du hier nur Geld."
    },
    {
      id: "crypto_dna",
      name: "Kryptografische Lebend-Signaturen",
      focus: "Nischen-Sicherheitsanwendungen",
      scores: {
        timeToMarket: 40,
        capitalEfficiency: 30,
        marketReadiness: 30,
        profitMargin: 60
      },
      verdict: "RISKY",
      analysis: "Technologisch cool, aber extrem kleiner Zielmarkt (Geheimdienste, Militär). Die Akquisezyklen dauern oft Jahre. Nicht geeignet für schnellen Cashflow."
    }
  ];

  const handleSimulate = () => {
    setIsSimulating(true);
    setProgress(0);
    setResults(null);

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSimulating(false);
          // Sort results by overall score
          const sorted = [...marketData].sort((a, b) => {
            const sumA = Object.values(a.scores).reduce((acc, val) => acc + val, 0);
            const sumB = Object.values(b.scores).reduce((acc, val) => acc + val, 0);
            return sumB - sumA;
          });
          setResults(sorted);
          return 100;
        }
        return prev + 5;
      });
    }, 100);
  };

  return (
    <div className="bg-cosmic-900/60 border border-cosmic-800 rounded-xl overflow-hidden p-5 space-y-6">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-cosmic-800/60 pb-5">
        <div>
          <span className="p-1 px-2.5 mb-1.5 inline-block rounded-full bg-amber-500/10 text-amber-450 border border-amber-500/20 text-[10px] uppercase font-bold tracking-widest leading-none">
            📉 MARKT- & RENDITE-SIMULATION
          </span>
          <h2 className="text-lg font-display font-medium text-white tracking-widest uppercase">
            Monetarisierungs-KI Evaluierung
          </h2>
          <p className="text-xs text-cosmic-400">
            Simuliere Kapitalbedarf, ROI und Skalierbarkeit der DNA-Use-Cases für maximalen Reichtum
          </p>
        </div>

        <button
          onClick={handleSimulate}
          disabled={isSimulating}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-sans font-bold text-xs tracking-wider uppercase rounded-lg border border-amber-500/30 flex items-center gap-2 cursor-pointer transition-all shrink-0"
        >
          {isSimulating ? (
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 animate-spin" />
              <span>Simuliere Märkte ({progress}%)...</span>
            </div>
          ) : (
            <>
              <Play className="w-4 h-4" />
              <span>Investment-Simulation Starten</span>
            </>
          )}
        </button>
      </div>

      {isSimulating && (
        <div className="space-y-2">
          <div className="flex justify-between text-[10px] font-mono text-cosmic-400">
            <span>Analysiere globale Biotech-Wirtschaftsdaten...</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-cosmic-950 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-amber-500 h-1.5 rounded-full transition-all duration-75"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      )}

      {results && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
          
          <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-xl p-4 flex gap-4 items-start">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-mono font-bold text-emerald-400 uppercase">
                Fazit der Simulation: Software as a Service (Middleware)
              </h3>
              <p className="text-xs text-cosmic-300 leading-relaxed">
                Du hast vollkommen recht. DNA-Storage erfordert physische Hardware, die wir im Moment gar nicht besser oder günstiger skalieren können (Amazon und Google haben Rechenzentren, wir nicht). 
                <br/><br/>
                <b>Die goldene Regel:</b> Verdiene dein Geld mit "Bits, nicht mit Atomen" in der Startphase! 
                Das bedeutet: Wir verpacken unsere Engine als <b>Software/API-Middleware für Labore</b>. Die Labore haben das krasse Equipment. Wir liefern ihnen eine Software, die deren Prozesse massiv beschleunigt und Fehler vermeidet. Dafür zahlen sie horrende Lizenzgebühren.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {results.map((res, index) => {
              const isWinner = res.verdict === "WINNER";
              const isRisky = res.verdict === "RISKY";

              return (
                <div 
                  key={res.id} 
                  className={`bg-cosmic-950/50 p-4 border rounded-xl flex flex-col justify-between ${
                    isWinner ? "border-emerald-500/50" : isRisky ? "border-amber-500/50" : "border-rose-500/50"
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        {index === 0 && <span className="text-[9px] font-mono font-bold text-black bg-emerald-400 px-1.5 py-0.5 rounded uppercase mb-1 block w-fit">Platz 1</span>}
                        <h4 className="text-sm font-mono font-bold text-white">{res.name}</h4>
                        <span className="text-[10px] text-cosmic-400">{res.focus}</span>
                      </div>
                      <div className={`px-2 py-1 rounded text-[9px] font-bold font-mono border ${
                        isWinner ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30" : 
                        isRisky ? "bg-amber-500/10 text-amber-400 border-amber-500/30" : 
                        "bg-rose-500/10 text-rose-400 border-rose-500/30"
                      }`}>
                        {res.verdict}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <MetricBar label="Time to Market" value={res.scores.timeToMarket} icon={<Clock className="w-3 h-3" />} />
                      <MetricBar label="Kein Hardware Capital (SaaS)" value={res.scores.capitalEfficiency} icon={<Banknote className="w-3 h-3" />} />
                      <MetricBar label="Marktbereitschaft" value={res.scores.marketReadiness} icon={<Target className="w-3 h-3" />} />
                      <MetricBar label="Profitmarge" value={res.scores.profitMargin} icon={<TrendingUp className="w-3 h-3" />} />
                    </div>

                    <div className="pt-3 border-t border-cosmic-800/80 text-[10px] text-cosmic-300">
                      {res.analysis}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

    </div>
  );
}

function MetricBar({ label, value, icon }: { label: string, value: number, icon: React.ReactNode }) {
  // Color code based on value
  const bgClass = value >= 80 ? "bg-emerald-500" : value >= 50 ? "bg-amber-500" : "bg-rose-500";
  
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-[9px] font-mono text-cosmic-400 uppercase">
        <span className="flex items-center gap-1">{icon} {label}</span>
        <span>{value}/100</span>
      </div>
      <div className="w-full bg-cosmic-900 rounded-full h-1.5">
        <div className={`h-1.5 rounded-full ${bgClass}`} style={{ width: `${value}%` }}></div>
      </div>
    </div>
  );
}
