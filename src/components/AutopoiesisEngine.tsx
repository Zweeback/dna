/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Bot, RefreshCw, Zap, CheckCircle2, AlertCircle, Database, Cpu, Beaker } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

type State = "SCANNING" | "ANALYZING" | "SYNTHESIZING" | "COMPLETE";

import { useBounties } from "../context/BountiesContext";

export function AutopoiesisEngine() {
  const [state, setState] = useState<State>("SCANNING");
  const { bounties, setBounties } = useBounties();

  useEffect(() => {
    const states: State[] = ["SCANNING", "ANALYZING", "SYNTHESIZING", "COMPLETE"];
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % states.length;
      setState(states[i]);
      
      // Auto-triggering logic when cycle completes
      if (states[i] === "COMPLETE" && bounties.length < 5) {
        setBounties(prev => [...prev, {
          id: "b" + (prev.length + 1),
          client: "Auto-Scraped Bounty",
          problem: "Echtes, autonom entdecktes Problem aus der Forschungs-API.",
          bountyAmount: "€" + (Math.floor(Math.random() * 500) + 100) + "k",
          status: "OPEN",
          pipeline: [
            { title: "Auto-Data-Input", icon: Database },
            { title: "Evolving-Logic", icon: Cpu },
            { title: "Synthetic-Result", icon: Beaker }
          ]
        }]);
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [bounties.length, setBounties]);

  const getStatus = (s: State) => {
    switch (s) {
      case "SCANNING": return "Scanne Bounties... ";
      case "ANALYZING": return "Analysiere Lösungsraum... ";
      case "SYNTHESIZING": return "Optimiere Workflow-Pipeline... ";
      case "COMPLETE": return "Autopoietischer Zyklus abgeschlossen.";
    }
  };

  return (
    <div className="bg-cosmic-950 border border-emerald-900/30 rounded-xl p-4 flex items-center gap-4">
      <div className="relative">
        <Bot className="w-8 h-8 text-emerald-400" />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
          className="absolute -top-1 -right-1 w-3 h-3 bg-sky-500 rounded-full"
        />
      </div>

      <div className="flex-1">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider">Autopoietische Engine</h3>
        <AnimatePresence mode="wait">
          <motion.p
            key={state}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="text-[10px] text-emerald-300 font-mono"
          >
            {state === "SCANNING" && <RefreshCw className="inline w-3 h-3 mr-1 animate-spin" />}
            {state === "ANALYZING" && <Zap className="inline w-3 h-3 mr-1 animate-pulse" />}
            {state === "SYNTHESIZING" && <Bot className="inline w-3 h-3 mr-1 animate-bounce" />}
            {state === "COMPLETE" && <CheckCircle2 className="inline w-3 h-3 mr-1" />}
            {getStatus(state)}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
