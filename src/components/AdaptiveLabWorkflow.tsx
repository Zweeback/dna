/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Network, 
  Search, 
  ArrowRight, 
  Settings2, 
  Beaker, 
  Flame, 
  GitMerge, 
  Database,
  Cpu,
  Layers,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  AlertTriangle,
  FileText
} from "lucide-react";
import { motion } from "motion/react";
import { useBounties } from "../context/BountiesContext";

interface Module {
  title: string;
  icon: any;
}

interface Bounty {
  id: string;
  client: string;
  problem: string;
  bountyAmount: string;
  status: "OPEN" | "MATCHED" | "SOLVING";
  pipeline: Module[];
}

export function AdaptiveLabWorkflow() {
  const [selectedBounty, setSelectedBounty] = useState<string | null>("b1");
  const [viewMode, setViewMode] = useState<"pipeline" | "development">("pipeline");
  const [isScraping, setIsScraping] = useState(false);
  // Use context
  const { bounties, setBounties } = useBounties();

  const currentBounty = bounties.find(b => b.id === selectedBounty);

  const runAutoscraper = () => {
    setIsScraping(true);
    
    // Simulate complex scraping of external research documents
    setTimeout(() => {
      const mockOpportunities = [
        {
          client: "CRISPR Therapeutics Group",
          problem: "Optimierung der gRNA-Effizienz für zielgerichtete Mutationen in iPS-Zellen.",
          bounty: "€850k"
        },
        {
          client: "Synthetic Biology Lab Zurich",
          problem: "Entwicklung metabolischer Netzwerke zur hocheffizienten Produktion von Biokunststoffen.",
          bounty: "€600k"
        },
        {
          client: "Global RNA Consortium",
          problem: "Verbesserung der LNP-Stabilität für klimatisch schwierige Lieferketten.",
          bounty: "€1.1M"
        }
      ];

      const randomEntry = mockOpportunities[Math.floor(Math.random() * mockOpportunities.length)];

      const newBounty: Bounty = {
        id: "b" + (bounties.length + 1),
        client: randomEntry.client,
        problem: randomEntry.problem,
        bountyAmount: randomEntry.bounty,
        status: "OPEN",
        pipeline: [
          { title: "Input-Data", icon: Database },
          { title: "Processor-Module", icon: Cpu },
          { title: "Output-Synthesizer", icon: Beaker }
        ]
      };
      setBounties([newBounty, ...bounties]);
      setIsScraping(false);
    }, 2000);
  };

  return (
    <div className="bg-cosmic-900/60 border border-cosmic-800 rounded-xl overflow-hidden p-5 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-cosmic-800/60 pb-5">
        <div>
          <span className="p-1 px-2.5 mb-1.5 inline-block rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20 text-[10px] uppercase font-bold tracking-widest leading-none">
            🧩 ADAPTIVE PROBLEMLÖSUNG (MARKET-PULL)
          </span>
          <h2 className="text-lg font-display font-medium text-white tracking-widest uppercase">
            Demand Aggregator & Modulare Pipeline
          </h2>
        </div>
        
        <button 
          onClick={runAutoscraper}
          disabled={isScraping}
          className="flex items-center gap-2 bg-cosmic-800 hover:bg-cosmic-700 text-white text-[10px] font-bold py-2 px-3 rounded-lg transition-colors border border-cosmic-600"
        >
          <RefreshCw className={`w-3 h-3 ${isScraping ? "animate-spin" : ""}`} />
          {isScraping ? "Scrape neue Bounties..." : "Neue Challenges scannen"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Demand Scraping (Reale Kundeninteressen) */}
        <div className="bg-cosmic-950/40 p-4 border border-cosmic-800 rounded-xl space-y-4">
          <div className="flex items-center gap-2 border-b border-cosmic-800/80 pb-2">
            <Search className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-mono font-bold text-white uppercase">
              1. Market-Pull: Reale Bedarfe (Bounties) scannen
            </h3>
          </div>
          
          <div className="space-y-3 mt-4">
            {bounties.map((bounty) => (
              <div 
                key={bounty.id}
                onClick={() => setSelectedBounty(bounty.id)}
                className={`p-3 rounded-lg border text-left cursor-pointer transition-all ${
                  selectedBounty === bounty.id 
                    ? "bg-sky-900/20 border-sky-500/50" 
                    : "bg-cosmic-900/30 border-cosmic-800 hover:border-cosmic-600"
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="text-[10px] font-mono font-bold text-sky-400">{bounty.client}</span>
                  <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/30 rounded text-[9px] font-mono font-bold">
                    {bounty.bountyAmount} Budget
                  </span>
                </div>
                <p className="text-xs text-cosmic-200 mt-1.5">{bounty.problem}</p>
                
                <div className="mt-3 flex items-center justify-between text-[9px] font-mono">
                  <span className={bounty.status === "OPEN" ? "text-emerald-400" : "text-amber-400"}>
                    ● {bounty.status}
                  </span>
                  {selectedBounty === bounty.id && (
                    <span className="text-sky-400 flex items-center gap-1">
                      In Engine laden <ArrowRight className="w-3 h-3" />
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: The "Counter" Adaptive Engine */}
        <div className="bg-cosmic-950 p-4 border border-cosmic-800 rounded-xl flex flex-col h-full">
          <div className="flex items-center justify-between border-b border-cosmic-800/80 pb-2 mb-4">
            <div className="flex items-center gap-2">
              <Network className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-mono font-bold text-white uppercase">
                2. Pipeline: {viewMode === "pipeline" ? "Modulare Zusammenstellung" : "Entwicklungs-Details"}
              </h3>
            </div>
            
            <div className="flex gap-1 bg-cosmic-950 rounded-lg p-0.5 border border-cosmic-800">
              <button 
                onClick={() => setViewMode("pipeline")}
                className={`px-3 py-1 rounded text-[9px] font-bold uppercase ${viewMode === 'pipeline' ? 'bg-emerald-900/50 text-emerald-300' : 'text-cosmic-500'}`}
              >Pipeline</button>
              <button 
                onClick={() => setViewMode("development")}
                className={`px-3 py-1 rounded text-[9px] font-bold uppercase ${viewMode === 'development' ? 'bg-sky-900/50 text-sky-300' : 'text-cosmic-500'}`}
              >Entwicklung</button>
            </div>
          </div>

          <div className="flex-1 bg-cosmic-900/30 border border-cosmic-800/50 rounded-lg p-3 relative overflow-hidden flex flex-col gap-3 justify-center">
            {viewMode === "pipeline" ? (
              <>
            <div className="flex items-center gap-2 w-full">
              <div className="w-1/3 bg-sky-500/10 border border-sky-500/30 p-2 rounded text-center">
                <Database className="w-4 h-4 text-sky-400 mx-auto mb-1" />
                <span className="text-[8px] font-mono text-sky-300 block uppercase">Input-Sequenz (Fehlerhaft)</span>
              </div>
              <div className="flex-1 h-px bg-cosmic-700 relative">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border border-cosmic-500 bg-cosmic-900"></div>
              </div>
            </div>

            <div className="pl-6 border-l border-cosmic-700 ml-[16.66%] flex flex-col gap-2 relative">
              <div className="absolute -left-1.5 top-1/2 -translate-y-1/2 bg-cosmic-800 p-0.5 rounded border border-cosmic-700 z-10">
                <Layers className="w-3 h-3 text-cosmic-400" />
              </div>

              {currentBounty?.pipeline.map((mod, i) => (
                <motion.div 
                  initial={{ x: -10, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                  key={selectedBounty + "-" + i}
                  className={`bg-cosmic-950 border ${i === 2 ? 'border-emerald-500/50' : 'border-cosmic-600'} p-2 rounded flex items-center justify-between`}
                >
                  <div className="flex items-center gap-2">
                    <mod.icon className={`w-3.5 h-3.5 ${i === 2 ? 'text-emerald-400' : 'text-cosmic-300'}`} />
                    <span className={`text-[9px] font-mono ${i === 2 ? 'text-emerald-400' : 'text-cosmic-300'} uppercase ${i === 2 ? 'font-bold' : ''}`}>{mod.title}</span>
                  </div>
                  {i === 2 ? <Settings2 className="w-3 h-3 text-emerald-400 animate-spin" /> : <CheckCircle className="w-3 h-3 text-emerald-500" />}
                </motion.div>
              ))}
            </div>

            <div className="flex items-center gap-2 w-full mt-1">
              <div className="flex-1 h-px bg-cosmic-700"></div>
              <div className="w-1/3 bg-emerald-500/10 border border-emerald-500/30 p-2 rounded text-center">
                <Beaker className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                <span className="text-[8px] font-mono text-emerald-300 block uppercase">Optimierte Lösung</span>
              </div>
            </div>
              </>
            ) : (
              <div className="text-[10px] text-cosmic-300 p-4 space-y-4">
                {currentBounty?.id === 'b1' && (
                  <>
                    <h4 className="font-bold text-white uppercase tracking-wider">{currentBounty.client} - Pipeline-Details</h4>
                    <div className="space-y-4">
                      <div>
                        <p className="font-bold text-white mb-1">Eingabe-Sequenz-Analyse</p>
                        <p>Genom-Alignments: 2.451 | Off-Target-Hotspots: 14</p>
                      </div>
                      <div>
                        <p className="font-bold text-white mb-1">gRNA-Scoring (Algorithmus: Hsu-Zhang)</p>
                        <p>ø-Score: 0.89 | Top-Treffer mit Score &gt; 0.95: 35</p>
                      </div>
                      <div className="animate-pulse w-full bg-cosmic-800 h-2 rounded-full overflow-hidden">
                        <div className="bg-sky-500 w-[65%] h-full"></div>
                      </div>
                      <p className="text-sky-500">Simulation der Bindungsenergie-Kinetik läuft...</p>
                    </div>
                  </>
                )}
                {currentBounty?.id === 'b3' && (
                  <>
                    <h4 className="font-bold text-white uppercase tracking-wider">{currentBounty.client} - Pipeline-Details</h4>
                    <div className="space-y-4">
                      <div>
                        <p className="font-bold text-white mb-1">Fehlerkorrektur-Effizienz</p>
                        <p>Reed-Solomon Raten: 99.8% | Bit-Error-Rate: 0.0001</p>
                      </div>
                      <div>
                        <p className="font-bold text-white mb-1">Synthetik-Stabilitäts-Modell</p>
                        <p>Simulierte Halbwertszeit bei 20°C: 450 Jahre</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-emerald-500" />
                        <span>Daten-Integrität bestätigt.</span>
                      </div>
                      <button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-1 rounded">Export Synthese-File</button>
                    </div>
                  </>
                )}
                {!['b1', 'b3'].includes(currentBounty?.id || '') && (
                  <p>Keine spezifischen Entwicklungsdaten für diesen Bounty verfügbar.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
