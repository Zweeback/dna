/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  Building2, 
  Handshake, 
  CreditCard, 
  TrendingUp, 
  Users,
  FlaskConical,
  Target
} from "lucide-react";

export function MonetizationStrategy() {
  return (
    <div className="bg-cosmic-900/60 border border-cosmic-800 rounded-xl overflow-hidden p-5 space-y-6">
      
      <div className="border-b border-cosmic-800/60 pb-5">
        <span className="p-1 px-2.5 mb-1.5 inline-block rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] uppercase font-bold tracking-widest leading-none">
          💰 KONKRETER REICHTUMSPLAN (WHO & HOW)
        </span>
        <h2 className="text-lg font-display font-medium text-white tracking-widest uppercase">
          Monetarisierungs-Strategie für BioNode
        </h2>
      </div>

      {/* Target Audiences */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: "Big Pharma", icon: Building2, desc: "Zahlen Enterprise-Lizenzen für Sicherheit und Compliance.", money: "High Tier" },
          { title: "Forschungsinstitute", icon: FlaskConical, desc: "Zahlen über Grants/Projektbudgets (SaaS).", money: "Mid Tier" },
          { title: "Biotech Startups", icon: Target, desc: "Zahlen pro Nutzung/Projekt (Pay-per-Compute).", money: "Growth Tier" },
        ].map((item, i) => (
          <div key={i} className="bg-cosmic-950/40 p-4 rounded-xl border border-cosmic-800 flex flex-col gap-2">
            <item.icon className="w-5 h-5 text-emerald-400" />
            <h4 className="text-xs font-bold text-white uppercase">{item.title}</h4>
            <p className="text-[10px] text-cosmic-400 flex-1">{item.desc}</p>
            <span className="text-[9px] font-mono font-bold text-emerald-500 uppercase">{item.money}</span>
          </div>
        ))}
      </div>

      {/* Monetization Models */}
      <div className="bg-cosmic-950/60 p-4 rounded-xl border border-cosmic-800 space-y-4">
        <h3 className="text-xs font-mono font-bold text-white uppercase flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-emerald-400" />
          Wie genau fließt das Geld?
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-cosmic-900/50 p-3 rounded-lg border border-cosmic-700">
            <h5 className="text-[10px] font-bold text-white uppercase mb-1">1. SaaS-Lizenzierung (Enterprise)</h5>
            <p className="text-[9px] text-cosmic-300">Big Pharma zahlt monatlich für den Zugang zur geschlossenen Instanz. Garantierte Sicherheit, Audit-Logs, dedizierter Vor-Ort Support.</p>
          </div>
          <div className="bg-cosmic-900/50 p-3 rounded-lg border border-cosmic-700">
            <h5 className="text-[10px] font-bold text-white uppercase mb-1">2. Bounty-Transaktionsgebühr</h5>
            <p className="text-[9px] text-cosmic-300">Wir vermitteln industrielle Probleme an freie Bioinformatiker. Wenn die Lösung per Plattform-Workflow geliefert wird, ziehen wir 15% Vermittlungsgebühr ab.</p>
          </div>
          <div className="bg-cosmic-900/50 p-3 rounded-lg border border-cosmic-700">
            <h5 className="text-[10px] font-bold text-white uppercase mb-1">3. Compute/API Usage Fees</h5>
            <p className="text-[9px] text-cosmic-300">Startups zahlen nicht für die Plattform, sondern für die Ausführung der Workflows. Jeder API-Call nach außen (AlphaFold, Datenbank-Abfrage) kostet einen kleinen Cent-Betrag als Markup.</p>
          </div>
        </div>
      </div>

      <div className="bg-amber-950/20 border border-amber-500/30 p-4 rounded-xl flex items-start gap-3">
        <Handshake className="w-5 h-5 text-amber-400 shrink-0" />
        <p className="text-[10px] text-cosmic-200 leading-relaxed">
          <b>Konkret:</b> Wir fangen an, indem wir <i>Bounties</i> (Forschungs-Grants) auf LinkedIn oder spezialisierten Biotech-Portalen scannen und diese Plattform-instanz als "Lösung" direkt per Cold-Email an den verantwortlichen Lab-Lead anbieten. Wir bieten ihnen ein 3-monatiges Pilot-Projekt an, in dem wir deren größte Schmerzstelle (z.B. LNP-Fehler) via Node-Workflow lösen.
        </p>
      </div>

    </div>
  );
}
