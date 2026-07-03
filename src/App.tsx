/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Header } from "./components/Header";
import { CosmicDNAHelix } from "./components/CosmicDNAHelix";
import { CellularEngine } from "./components/CellularEngine";
import { StatusCard } from "./components/StatusCard";
import { CloudIntegrator } from "./components/CloudIntegrator";
import { BiomedicalPortal } from "./components/BiomedicalPortal";
import { MarketSimulator } from "./components/MarketSimulator";
import { AdaptiveLabWorkflow } from "./components/AdaptiveLabWorkflow";
import { MasterPlanRecap } from "./components/MasterPlanRecap";
import { MonetizationStrategy } from "./components/MonetizationStrategy";
import { DortmundResearchHub } from "./components/DortmundResearchHub";
import { ResourceLibrary } from "./components/ResourceLibrary";
import { AutopoiesisEngine } from "./components/AutopoiesisEngine";
import { TransitionMatrix } from "./components/TransitionMatrix";
import { DNAPool } from "./components/DNAPool";
import { ControlPanel } from "./components/ControlPanel";
import { Console } from "./components/Console";
import { encode, decode, simulateEnvironment, Oligo } from "./dna_utils";
import { TEXT_PRESETS } from "./types";
import { Sparkles, Library } from "lucide-react";

import { BountiesProvider } from "./context/BountiesContext";

export default function App() {
  return (
    <BountiesProvider>
      <AppContent />
    </BountiesProvider>
  );
}

function AppContent() {
  const [inputText, setInputText] = useState(TEXT_PRESETS[0].text);
  const [payloadSizeBytes, setPayloadSizeBytes] = useState(8);
  const [useXORRedundancy, setUseXORRedundancy] = useState(true);
  const [lossRate, setLossRate] = useState(0.15); // 15% dilution loss
  const [mutationRate, setMutationRate] = useState(0.01); // 1% mutation rate

  // Simulation results states
  const [originalOligos, setOriginalOligos] = useState<Oligo[]>([]);
  const [originalNumDataPackets, setOriginalNumDataPackets] = useState<number>(0);
  const [activePool, setActivePool] = useState<Oligo[]>([]);
  const [decodedText, setDecodedText] = useState<string>("");
  const [reconstructionSuccess, setReconstructionSuccess] = useState<boolean | null>(null);
  const [recoveryLog, setRecoveryLog] = useState<string[]>([]);
  const [selectedOligo, setSelectedOligo] = useState<Oligo | null>(null);

  // Auto-synthesi on load so the screen has starting content
  useEffect(() => {
    handleSynthesize();
  }, []);

  // Event handler for "Encode & Synthesise"
  const handleSynthesize = () => {
    // Generate original oligos from current text input
    const encoded = encode(inputText, useXORRedundancy, payloadSizeBytes);
    
    // Calculate how many standard (data) oligos were generated
    // (We need this value during decoding to restore any padding correctly)
    const dataOligoCount = encoded.filter(o => !o.isXORParity).length;

    setOriginalOligos(encoded);
    setOriginalNumDataPackets(dataOligoCount);
    
    // Before introducing simulation, show the pool as fully healthy
    setActivePool(encoded);
    
    // Reset decoding states until the user runs the "Sequencing" step
    setDecodedText("");
    setReconstructionSuccess(null);
    setRecoveryLog([]);
    setSelectedOligo(null);
  };

  // Event handler for "Sequence & Decode"
  const handleSequence = () => {
    if (originalOligos.length === 0) return;

    // 1. Simulate environmental changes (damage, mutations, losses)
    const simulatedPool = simulateEnvironment(originalOligos, lossRate, mutationRate);
    setActivePool(simulatedPool);

    // 2. Feed the damaged pool into the decoding logic
    const decodeReport = decode(
      simulatedPool,
      originalNumDataPackets,
      useXORRedundancy,
      payloadSizeBytes
    );

    // 3. Update simulation output states
    setDecodedText(decodeReport.text);
    setReconstructionSuccess(decodeReport.reconstructionSuccess);
    setRecoveryLog(decodeReport.recoveryLog);

    // Optional: Auto-select first surviving or corrupted oligo for inspection,
    // or preserve selected if it survived
    if (selectedOligo) {
      const updatedSelect = decodeReport.recoveredOligos.find(o => o.id === selectedOligo.id);
      if (updatedSelect) {
        setSelectedOligo(updatedSelect);
      } else {
        setSelectedOligo(null);
      }
    } else if (decodeReport.recoveredOligos.length > 0) {
      setSelectedOligo(decodeReport.recoveredOligos[0]);
    }
  };

  const handleLoadSimulation = (data: {
    inputText: string;
    useXORRedundancy: boolean;
    payloadSizeBytes: number;
    lossRate: number;
    mutationRate: number;
  }) => {
    setInputText(data.inputText);
    setUseXORRedundancy(data.useXORRedundancy);
    setPayloadSizeBytes(data.payloadSizeBytes);
    setLossRate(data.lossRate);
    setMutationRate(data.mutationRate);

    const encoded = encode(data.inputText, data.useXORRedundancy, data.payloadSizeBytes);
    const dataOligoCount = encoded.filter(o => !o.isXORParity).length;
    setOriginalOligos(encoded);
    setOriginalNumDataPackets(dataOligoCount);
    setActivePool(encoded);
    
    setDecodedText("");
    setReconstructionSuccess(null);
    setRecoveryLog([]);
    setSelectedOligo(null);
  };

  return (
    <div className="min-h-screen bg-cosmic-950 text-cosmic-100 flex flex-col antialiased">
      {/* Visual background decorations */}
      <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-cosmic-550/5 to-transparent pointer-events-none" />

      {/* Styled Top Header */}
      <Header />

      <main className="flex-grow p-4 md:p-8 max-w-7xl mx-auto w-full space-y-8 relative z-10">
        
        {/* Cinematic Deep Space Interactive Hero DNA Strand */}
        <CosmicDNAHelix />

        {/* Virtuelle zelluläre Biophysik-Engine (Transcription, Translation, Spaltung) */}
        <CellularEngine />

        {/* Row 1: Key Performance Indicators */}
        <StatusCard
          originalOligos={originalOligos}
          activePool={activePool}
          reconstructionSuccess={reconstructionSuccess}
        />

        {/* Cloud Persistence and Workspace Integrations (Firestore, Auth, Google Drive & Picker) */}
        <CloudIntegrator
          inputText={inputText}
          setInputText={setInputText}
          payloadSizeBytes={payloadSizeBytes}
          setPayloadSizeBytes={setPayloadSizeBytes}
          useXORRedundancy={useXORRedundancy}
          setUseXORRedundancy={setUseXORRedundancy}
          lossRate={lossRate}
          setLossRate={setLossRate}
          mutationRate={mutationRate}
          setMutationRate={setMutationRate}
          originalOligos={originalOligos}
          onLoadSimulation={handleLoadSimulation}
          reconstructionSuccess={reconstructionSuccess}
          decodedText={decodedText}
        />

        {/* Automatisiertes Laborbestellungs-Portal & Forschungs-Roadmap */}
        <BiomedicalPortal />

        {/* Markt Simulator & Business Logic */}
        <MarketSimulator />

        {/* Executive Summary & Skalierbarer Masterplan */}
        <MasterPlanRecap />

        <AutopoiesisEngine />

        {/* Monetarisierungsstrategie */}
        <MonetizationStrategy />

        {/* Offline-Recherche Desk */}
        <DortmundResearchHub />

        {/* Ressourcen Bibliothek */}
        <ResourceLibrary />

        {/* Demand Driven Adaptive Engine */}
        <AdaptiveLabWorkflow />

        {/* Row 2: Controls and Automat Explanation */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <ControlPanel
              inputText={inputText}
              setInputText={setInputText}
              payloadSizeBytes={payloadSizeBytes}
              setPayloadSizeBytes={setPayloadSizeBytes}
              useXORRedundancy={useXORRedundancy}
              setUseXORRedundancy={setUseXORRedundancy}
              lossRate={lossRate}
              setLossRate={setLossRate}
              mutationRate={mutationRate}
              setMutationRate={setMutationRate}
              onSynthesize={handleSynthesize}
              onSequence={handleSequence}
              hasOligos={originalOligos.length > 0}
            />
          </div>
          
          <div>
            <TransitionMatrix />
          </div>
        </div>

        {/* Row 3: Interative DNA Solution Pool particle visualizer */}
        <DNAPool
          originalOligos={originalOligos}
          activePool={activePool}
          selectedOligo={selectedOligo}
          setSelectedOligo={setSelectedOligo}
          lossRate={lossRate}
        />

        {/* Row 4: Sequencer/Console logs and decoded outputs */}
        <Console
          logs={recoveryLog}
          decodedText={decodedText}
          success={reconstructionSuccess}
        />

      </main>

      {/* Aesthetic Site Footer */}
      <footer className="py-6 px-8 border-t border-cosmic-800 text-center text-xs font-mono text-cosmic-400 mt-auto bg-cosmic-950/80">
        <p className="flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-cosmic-400" />
          DNA Datenspeicher-Laboratorium <span>•</span> Entwickelt für Bio-Informatik v0.5 <span>•</span> Keine Cookies
        </p>
      </footer>
    </div>
  );
}
