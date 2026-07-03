/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Dna, 
  FlaskConical, 
  Send, 
  TrendingUp, 
  ShieldAlert, 
  Boxes, 
  Coins, 
  Award, 
  Globe, 
  Terminal, 
  CheckCircle, 
  Loader2,
  Lock,
  ChevronRight,
  Sparkles,
  Search,
  HardDrive
} from "lucide-react";
import { auth, db } from "../firebase";
import { doc, collection, addDoc, serverTimestamp } from "firebase/firestore";

interface UseCase {
  id: string;
  title: string;
  category: "medizin" | "archivierung" | "sicherheit" | "biocomputing";
  darkNumber: string; // The "Dunkelziffer" / hidden target market
  humanFrustration: string; // Current manual bottlenecks requiring human intervention
  solution: string; // How this autonomic portal automates & solves it
  economicValue: string; // Why it makes the pipeline automatedly wealthy
}

export function BiomedicalPortal() {
  const [activeTab, setActiveTab] = useState<"portal" | "roadmap" | "usecases">("portal");
  const [targetApplication, setTargetApplication] = useState<string>("krebs_therapie");
  const [redundancyLevel, setRedundancyLevel] = useState<string>("high");
  const [nucleoVolume, setNucleoVolume] = useState<number>(250);
  const [crisprCheck, setCrisprCheck] = useState<boolean>(true);
  const [orderLogs, setOrderLogs] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [orderSuccess, setOrderSuccess] = useState<boolean>(false);

  // Use-case catalog tailored to the user's autonomic wealth generation outline
  const useCases: UseCase[] = [
    {
      id: "1",
      title: "Präzisions-Krebstherapie & Antigen-Modelle",
      category: "medizin",
      darkNumber: "92% aller maßgeschneiderten mRNA-Krebsstudien scheitern an Übertragungsfehlern manueller Labor-Pipelines.",
      humanFrustration: "Manuelle Qualitätschecks von Aminosäurekombinationen verzögern die therapeutische Synthese um bis zu 14 Tage.",
      solution: "Unser Portal übersetzt therapeutische RNA fehlerfrei über Goldman-Trisymmetrie in DNA-Matrizen und führt automatische CRISPR-Verifikation durch.",
      economicValue: "Preispunkt: €4.500 pro fehlerfreie Sequenzierungs-Order. Ein autonomes Labor-Interface spart €50k Personalkosten pro Studie."
    },
    {
      id: "2",
      title: "Kaltes Datenarchiv für globale Genetische Erbgüter",
      category: "archivierung",
      darkNumber: "Archivierungs-Dunkelziffer: 120 Exabyte historischer Klimadaten weltweit lagern auf verrottenden Magnetbändern.",
      humanFrustration: "Rechenzentren müssen alle 5 Jahre Petabytes an Backup-Daten manuell überspielen und kühlen.",
      solution: "Kompakte, unzerstörbare molekulare Archivierung bei Raumtemperatur über thermisch stabile DNA-Matrix Stränge mit permanenter XOR-Redundanz.",
      economicValue: "Wiederkehrendes SaaS-Modell für staatliche Kernarchive zur dauerhaften Biospeicherung ohne Stromverbrauch."
    },
    {
      id: "3",
      title: "Schlüsselverteilung über lebende DNA-Signaturen",
      category: "sicherheit",
      darkNumber: "Quanten-Verschlüsselungen scheitern im Transportweg an physischen Abhörstationen.",
      humanFrustration: "Physische Übergabe von kryptografischen Hardware-Schlüsseln ist logistisch risikoreich und fehleranfällig.",
      solution: "Kryptografische Signaturschlüssel werden in die DNA-Basensequenzen integriert und können in lebenden, harmlosen Kulturen sicher weltweit verschickt werden.",
      economicValue: "Militärische und bankenrelevante Lizenzgebühren für ultrahartes Key-Seeding."
    },
    {
      id: "4",
      title: "Synthetische Impfstoff-Bibliotheken",
      category: "medizin",
      darkNumber: "Dunkelziffer: Bei Pandemieausbrüchen gehen kritische Stunden durch länderspezifische Datengateway-Bürokratie verloren.",
      humanFrustration: "Manuelles Bereitstellen digitaler Virenmodelle über ungesicherte Server mit fehlerhaften Rekonstruktionen.",
      solution: "Ein autonom gekoppeltes Portal lädt verschlüsselte Impfstoff-Konfigurationen direkt aus dezentralen Drive-Systemen und synthetisiert sie fehlerfrei.",
      economicValue: "Globale Bereitschafts-Lizenzen von führenden Pharma-Riesen für exklusive Sofortsynthese-Priorität."
    }
  ];

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setOrderSuccess(false);
    setOrderLogs([
      "📡 Verbinde mit autonomem Bioreaktor-Gateway...",
      "🔍 Starte automatische Sicherheitsprüfung (CRISPR-Abgleich & Toxizitätsmatrix)...",
    ]);

    setTimeout(() => {
      setOrderLogs(prev => [...prev, "🧬 Sequenzierung auf Goldman-Trisymmetrie-Konformität verifiziert. [PASS]"]);
    }, 1000);

    setTimeout(() => {
      setOrderLogs(prev => [...prev, "💾 Persistiere Order-Archiv in Firestore & Google Drive..."]);
    }, 2000);

    setTimeout(async () => {
      const orderRef = "order_" + Math.random().toString(36).substr(2, 9);
      
      // If user is logged in, optionally try to store the simulated order in Firestore for complete lifecycle fidelity!
      if (auth.currentUser) {
        try {
          await addDoc(collection(db, "users", auth.currentUser.uid, "orders"), {
            orderId: orderRef,
            targetApplication,
            redundancyLevel,
            volume: nucleoVolume,
            crisprActive: crisprCheck,
            createdAt: serverTimestamp(),
            status: "IN_SYNTHESIS_PIPELINE"
          });
        } catch (err) {
          console.error("Failed to store simulated order:", err);
        }
      }

      setOrderLogs(prev => [
        ...prev,
        `🚀 Biologische Synthese gestartet! Robotischer Synthesizer-Arm kalibriert.`,
        `📦 Order-ID: ${orderRef.toUpperCase()} erfolgreich im dezentralen Forschungsnetzwerk registriert!`
      ]);
      setIsSubmitting(false);
      setOrderSuccess(true);
    }, 3500);
  };

  return (
    <div className="bg-cosmic-900/60 border border-cosmic-800 rounded-xl overflow-hidden p-5 space-y-6">
      
      {/* Module Title Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-cosmic-800/60 pb-5">
        <div>
          <span className="p-1 px-2.5 mb-1.5 inline-block rounded-full bg-emerald-500/10 text-emerald-450 border border-emerald-500/20 text-[10px] uppercase font-bold tracking-widest leading-none">
            🚀 AUTONOMER KAUFIMPULS-HOOK & MONETISIERUNG
          </span>
          <h2 className="text-lg font-display font-medium text-white tracking-widest uppercase">
            Biomedizinisches Synthese-Portal & Roadmap
          </h2>
          <p className="text-xs text-cosmic-400">
            Skizziere dezentrale Verwertungs-Szenarien und wickle vollautomatische Labor-Sequenzierungsaufträge ab
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex p-1 bg-cosmic-950 border border-cosmic-800 rounded-lg shrink-0">
          <button
            onClick={() => setActiveTab("portal")}
            className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
              activeTab === "portal" ? "bg-cosmic-500 text-white" : "text-cosmic-400 hover:text-cosmic-200"
            }`}
          >
            🏪 Labor-Portal (UVP)
          </button>
          <button
            onClick={() => setActiveTab("usecases")}
            className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
              activeTab === "usecases" ? "bg-cosmic-500 text-white" : "text-cosmic-400 hover:text-cosmic-200"
            }`}
          >
            📊 Dunkelziffer - Use Cases
          </button>
          <button
            onClick={() => setActiveTab("roadmap")}
            className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
              activeTab === "roadmap" ? "bg-cosmic-500 text-white" : "text-cosmic-400 hover:text-cosmic-200"
            }`}
          >
            🛣️ Reichtums-Roadmap
          </button>
        </div>
      </div>

      {/* RENDER ACTIVE TAB */}
      
      {/* TAB 1: Labor Portal Order System */}
      {activeTab === "portal" && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          
          {/* Order Configuration Panel */}
          <form onSubmit={handleOrderSubmit} className="lg:col-span-3 bg-cosmic-950/40 p-4 border border-cosmic-800 rounded-xl space-y-4 text-left">
            <div className="flex items-center gap-2 border-b border-cosmic-800/80 pb-2.5">
              <FlaskConical className="w-4 h-4 text-emerald-400 animate-pulse" />
              <h3 className="text-xs font-mono font-bold text-white uppercase">
                Labor-Bestellkonfigurator (Autonomes Pipeline-Gateway)
              </h3>
            </div>

            {/* Target application */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-cosmic-400 uppercase block">
                Zelluläre Anwendung / therapeutischer Einsatzzweck
              </label>
              <select
                value={targetApplication}
                onChange={(e) => setTargetApplication(e.target.value)}
                className="w-full bg-cosmic-950 border border-cosmic-800 rounded-lg p-2 text-xs text-cosmic-100 font-sans focus:outline-none focus:border-cosmic-500"
              >
                <option value="krebs_therapie">Präzisions-Krebstherapie & Immunzell-Signaturen</option>
                <option value="cold_archive">Permanentes, kohlendioxidneutrales Kalt-Datenarchiv</option>
                <option value="vaccine_library">Instant-Synthese Bibliothek für virale Antigene</option>
                <option value="crypto_plasmids">Kryptografische DNA-Chiffren für lebende Plasmide</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Redundancy */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-cosmic-400 uppercase block">
                  Kombinierte Fehlerkorrektur (Redundanz)
                </label>
                <select
                  value={redundancyLevel}
                  onChange={(e) => setRedundancyLevel(e.target.value)}
                  className="w-full bg-cosmic-950 border border-cosmic-800 rounded-lg p-2 text-xs text-cosmic-100 font-sans focus:outline-none focus:border-cosmic-500"
                >
                  <option value="none">Keine Korrektur (Manuelles Risiko)</option>
                  <option value="standard">Goldman-Basis Redundanz (Standard)</option>
                  <option value="high">Goldman-Basis + XOR-Multi-Parität (Pharma-Standard)</option>
                </select>
              </div>

              {/* Volume */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-cosmic-400 uppercase block">
                  Oligonucleotid-Produktionsvolumen (Milliarden Basen)
                </label>
                <input
                  type="number"
                  min="50"
                  max="50000"
                  value={nucleoVolume}
                  onChange={(e) => setNucleoVolume(Number(e.target.value))}
                  className="w-full bg-cosmic-950 border border-cosmic-800 rounded-lg p-2 text-xs text-cosmic-100 font-mono focus:outline-none focus:border-cosmic-500"
                />
              </div>
            </div>

            {/* CRISPR check toggle */}
            <div className="flex items-center gap-3 bg-cosmic-900/30 p-2.5 rounded-lg border border-cosmic-800 text-xs">
              <input
                type="checkbox"
                id="crispr_toggle"
                checked={crisprCheck}
                onChange={(e) => setCrisprCheck(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded border-cosmic-800 focus:ring-0 cursor-pointer"
              />
              <label htmlFor="crispr_toggle" className="text-cosmic-300 font-sans cursor-pointer select-none">
                <span className="font-bold text-white">Autonomen CRISPR-Sicherheits-Check erzwingen</span> (Verhindert toxische Mutation oder ungewollten Gendrift vor der Synthese-Freigabe automatisch)
              </label>
            </div>

            {/* Submit Trigger */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-sans font-bold text-xs tracking-wider uppercase rounded-lg border border-emerald-500/30 shadow shadow-emerald-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  Zellulärer Bioreaktor wird hochgefahren...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 text-white" />
                  Synthese-Auftrag autonom an Reaktor abschicken
                </>
              )}
            </button>
          </form>

          {/* Simulated Bioreaktor Command Terminal Output */}
          <div className="lg:col-span-2 bg-cosmic-950 border border-cosmic-800 rounded-xl p-4 flex flex-col justify-between h-auto text-left min-h-[290px]">
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-cosmic-800 pb-2">
                <div className="flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-rose-450" />
                  <span className="text-[10px] font-mono text-white font-bold tracking-wider uppercase">
                    REAKTOR-KOMMANDOZEILE
                  </span>
                </div>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              </div>

              {orderLogs.length === 0 ? (
                <div className="py-12 text-center text-cosmic-600 font-mono text-xs space-y-2">
                  <p>&gt;_ Warten auf Bestellübertragung...</p>
                  <p className="text-[10px] text-cosmic-700">Wählen Sie links Ihre Laborparameter und fordern Sie biologische Synthese an, um den biophysikalischen Stromkreis zu starten.</p>
                </div>
              ) : (
                <div className="space-y-2 font-mono text-[10px] text-cosmic-300">
                  {orderLogs.map((log, index) => (
                    <div key={index} className="flex items-start gap-1 p-1 rounded hover:bg-cosmic-900/30">
                      <span className="text-cosmic-500 shrink-0 select-none">&gt;</span>
                      <span className={log.includes("[PASS]") ? "text-emerald-400 font-bold" : log.includes("🚀") ? "text-amber-400 font-bold" : ""}>
                        {log}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Simulated Commercial Hooks Value props */}
            <div className="pt-3 border-t border-cosmic-800/80 text-[10px] text-cosmic-400 space-y-2">
              <div className="bg-cosmic-900/40 p-2.5 rounded-lg border border-cosmic-800/50 flex gap-2">
                <div className="p-1 px-1.5 h-fit text-[9px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded">
                  UVP
                </div>
                <p className=" leading-relaxed">
                  <span className="text-white font-semibold">Der Phishing-Hook für Forschungs-Labore:</span> Keine manuelle Fehleranalyse nötig. Jede rekonstruierte DNA-Matrix ist garantiert Goldman- und XOR-paritätsgeprüft, bevor teure Biosynthese-Roboter überhaupt anfahren.
                </p>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB 2: Use-cases Explorer showing "Dunkelziffern" */}
      {activeTab === "usecases" && (
        <div className="space-y-4">
          <div className="text-left bg-cosmic-950/30 p-4 border border-cosmic-800/50 rounded-xl">
            <h3 className="text-xs font-mono font-bold text-white uppercase mb-1">
              🔍 Analyse der biosynthetischen Dunkelziffern
            </h3>
            <p className="text-xs text-cosmic-400 max-w-3xl">
              Hinter den gängigen, sichtbaren Marktsegmenten stecken gigantische Probleme, die bisher massive menschliche Arbeitskraft verschlingen. Unsere dezentrale Middleware schaltet teure Vermittler und manuelle Verifikationsschritte vollkommen aus.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {useCases.map((uc) => (
              <div key={uc.id} className="bg-cosmic-950/40 p-4 border border-cosmic-800 hover:border-cosmic-600 rounded-xl text-left space-y-3 transition-colors">
                <div className="flex justify-between items-start gap-2 border-b border-cosmic-800 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 bg-cosmic-800 text-cosmic-300 rounded">
                      <Boxes className="w-4 h-4 text-emerald-400" />
                    </span>
                    <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                      {uc.title}
                    </h4>
                  </div>
                  <span className="p-0.5 px-2 bg-rose-500/10 text-rose-300 border border-rose-500/30 rounded text-[8.5px] font-mono font-bold uppercase">
                    {uc.category}
                  </span>
                </div>

                <div className="space-y-2 text-[11px] leading-relaxed">
                  <div>
                    <span className="text-[9px] font-mono text-rose-400 block uppercase font-bold">
                      ⚠️ DIE MARKT-DUNKELZIFFER:
                    </span>
                    <p className="text-cosmic-200 bg-rose-500/5 p-1.5 rounded border border-rose-500/10 mt-1">
                      {uc.darkNumber}
                    </p>
                  </div>

                  <div>
                    <span className="text-[9px] font-mono text-amber-400 block uppercase font-bold">
                      🛑 MANUELLIKE BOTTLENECKS (Bestehende Frustration):
                    </span>
                    <p className="text-cosmic-300">
                      {uc.humanFrustration}
                    </p>
                  </div>

                  <div>
                    <span className="text-[9px] font-mono text-emerald-400 block uppercase font-bold">
                      💡 UNSERE AUTONOME MITTELWARE:
                    </span>
                    <p className="text-cosmic-200">
                      {uc.solution}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-cosmic-850 flex justify-between items-center text-[10px] font-mono text-cosmic-400">
                  <span>Geschätzter Umsatz:</span>
                  <span className="text-emerald-400 font-bold bg-emerald-500/10 p-0.5 px-2 rounded-full border border-emerald-500/20">
                    {uc.economicValue.split(".")[0]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Autonomic roadmap to passive wealth */}
      {activeTab === "roadmap" && (
        <div className="space-y-6">
          <div className="bg-cosmic-950/30 p-4 border border-cosmic-800/80 rounded-xl text-left space-y-1">
            <h3 className="text-xs font-mono font-bold text-white uppercase">
              🛣️ DEZENTRALE ROADMAP & KAUFIMPULS SKIZZE
            </h3>
            <p className="text-xs text-cosmic-400">
              Vom dezentralen Laborportal zur globalen marktbeherrschenden DNA-Synthese Pipeline. So klinken wir uns in die medizinische Lieferkette ein und maximieren autonomen Reichtumszufluss.
            </p>
          </div>

          <div className="relative border-l border-cosmic-800/80 ml-4 md:ml-10 space-y-8 text-left py-2">
            
            {/* Step 1 */}
            <div className="relative pl-6 md:pl-10">
              <div className="absolute -left-[11px] top-1.5 p-1 bg-cosmic-900 border border-cosmic-500 rounded-full text-cosmic-300">
                <Dna className="w-3.5 h-3.5 text-cosmic-400" />
              </div>
              <div className="bg-cosmic-950/40 p-4 border border-cosmic-800/80 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono text-amber-500 font-bold uppercase">
                    PHASE 1: DER PHISHING-HOOK FÜR LABORE
                  </span>
                  <span className="text-[10px] font-mono text-cosmic-400">Meilenstein 1 ➞ Sofort produktiv</span>
                </div>
                <h4 className="text-xs font-mono font-bold text-white uppercase md:text-sm">
                  Dezentrales Verifikationsportal & Google Workspace-Kopplung
                </h4>
                <p className="text-xs text-cosmic-300 leading-relaxed">
                  Laboratorien und Pharmadienstleister speichern DNA-Matrix-Synthesen via Google Cloud & Workspace-Schnittstellen (Drive, Sheets). Unser Tool verifiziert CRISPR-Grenzwerte und Goldman-Codebeziehungen, bevor teure Realtests angestoßen werden.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative pl-6 md:pl-10">
              <div className="absolute -left-[11px] top-1.5 p-1 bg-cosmic-900 border border-emerald-500 rounded-full text-cosmic-300">
                <Coins className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="bg-cosmic-950/40 p-4 border border-cosmic-800/80 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase">
                    PHASE 2: DEZENTRALER BIOREAKTOR-CONTRACTS (SaaS)
                  </span>
                  <span className="text-[10px] font-mono text-cosmic-400">Meilenstein 2 ➞ 60% Marge</span>
                </div>
                <h4 className="text-xs font-mono font-bold text-white uppercase md:text-sm">
                  Autonome Auftragsabwicklung & Skalierbare Speicherpools
                </h4>
                <p className="text-xs text-cosmic-300 leading-relaxed">
                  Lizenzeinnahmen steigen durch die Bereitstellung dezentraler Firestore Cloud-Speicherpools. Durch Multi-User-Kollaboration können global verstreute Laboratorien CRISPR-Ketten verknüpfen, ohne sensible klinische Daten preiszugeben.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative pl-6 md:pl-10">
              <div className="absolute -left-[11px] top-1.5 p-1 bg-cosmic-900 border border-sky-500 rounded-full text-cosmic-300">
                <Globe className="w-3.5 h-3.5 text-sky-400" />
              </div>
              <div className="bg-cosmic-950/40 p-4 border border-cosmic-800/80 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-mono text-sky-400 font-bold uppercase">
                    PHASE 3: MARKTDOMINANZ & IN-VIVO BLOCKCHAIN
                  </span>
                  <span className="text-[10px] font-mono text-cosmic-400">Meilenstein 3 ➞ Autonomer Reichtum</span>
                </div>
                <h4 className="text-xs font-mono font-bold text-white uppercase md:text-sm">
                  Molekulare Krypto-Langzeitarchive & Synthetisches Cloudcomputing
                </h4>
                <p className="text-xs text-cosmic-300 leading-relaxed">
                  Unsere algorithmischen Paritätscodierungen werden zum weltweiten De-facto-Standard erhoben. Pharmafirmen zahlen exklusive Flatrates, um Sequenzen direkt über unser Portal in lebenden Hefezellen einzulagern, die im Tiefschlaf über Hunderte von Jahren fehlerfrei replizieren.
                </p>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
