/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { TEXT_PRESETS } from "../types";
import { Sliders, FlaskConical, Play, Cpu, ShieldCheck } from "lucide-react";

interface ControlPanelProps {
  inputText: string;
  setInputText: (text: string) => void;
  payloadSizeBytes: number;
  setPayloadSizeBytes: (size: number) => void;
  useXORRedundancy: boolean;
  setUseXORRedundancy: (val: boolean) => void;
  lossRate: number;
  setLossRate: (rate: number) => void;
  mutationRate: number;
  setMutationRate: (rate: number) => void;
  onSynthesize: () => void;
  onSequence: () => void;
  hasOligos: boolean;
}

export function ControlPanel({
  inputText,
  setInputText,
  payloadSizeBytes,
  setPayloadSizeBytes,
  useXORRedundancy,
  setUseXORRedundancy,
  lossRate,
  setLossRate,
  mutationRate,
  setMutationRate,
  onSynthesize,
  onSequence,
  hasOligos,
}: ControlPanelProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Inputs and custom presets */}
      <div className="lg:col-span-2 bg-cosmic-900/60 border border-cosmic-800 rounded-xl p-5 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-display font-semibold text-white tracking-wider flex items-center gap-2">
              DIGITALE REINSCHIENE (DATENEINGABE)
            </h3>
            <span className="text-xs text-cosmic-400 font-mono">
              {inputText.length} / 400 ZEICHEN
            </span>
          </div>

          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value.slice(0, 400))}
            placeholder="Gib hier deinen zu kodierenden digitalen Text oder Daten-Bitstream ein..."
            rows={4}
            className="w-full bg-cosmic-950/80 border border-cosmic-800 text-cosmic-100 rounded-lg p-3 text-xs placeholder-cosmic-500 focus:outline-none focus:border-cosmic-500 focus:ring-1 focus:ring-cosmic-500"
          />

          {/* Quick presets */}
          <div>
            <span className="text-[10px] uppercase font-mono text-cosmic-400 block mb-2 font-semibold">
              BIBLIOTHEK-VORLAGEN (PRESETS)
            </span>
            <div className="flex flex-wrap gap-2">
              {TEXT_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => setInputText(preset.text)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer ${
                    inputText === preset.text
                      ? "bg-cosmic-500/20 text-white border-cosmic-550"
                      : "bg-cosmic-950/40 text-cosmic-300 border-cosmic-800/80 hover:bg-cosmic-800/20"
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Action button bar */}
        <div className="mt-5 pt-4 border-t border-cosmic-800/60 flex flex-col sm:flex-row gap-3">
          <button
            onClick={onSynthesize}
            className="flex-1 px-4 py-3 bg-gradient-to-r from-cosmic-500 to-cosmic-600 outline-none border-0 text-white text-xs font-semibold rounded-lg hover:from-cosmic-400 hover:to-cosmic-500 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-cosmic-500/15 cursor-pointer"
          >
            <FlaskConical className="w-4 h-4" />
            1. DNA Synthetisieren (Verschlüsseln)
          </button>
          <button
            disabled={!hasOligos}
            onClick={onSequence}
            className={`flex-1 px-4 py-3 border outline-none text-xs font-semibold rounded-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
              hasOligos
                ? "bg-cosmic-950/80 hover:bg-cosmic-900 border-cosmic-600 text-cosmic-300"
                : "bg-cosmic-950/30 border-cosmic-800/50 text-cosmic-600 cursor-not-allowed"
            }`}
          >
            <Play className="w-4 h-4 text-emerald-400" />
            2. Sequenzieren & Dekodieren
          </button>
        </div>
      </div>

      {/* Simulator parameters */}
      <div className="bg-cosmic-900/60 border border-cosmic-800 rounded-xl p-5 flex flex-col justify-between">
        <h3 className="text-sm font-display font-semibold text-white tracking-wider flex items-center gap-2">
          BIOPHYSIK- & FEED-OPTIONEN
        </h3>

        <div className="space-y-4 flex-grow my-4">
          {/* Use XOR Parity Choice */}
          <div className="flex items-center justify-between p-2.5 bg-cosmic-950/40 border border-cosmic-800/60 rounded-lg">
            <div className="flex flex-col">
              <span className="text-[11px] font-mono font-semibold text-white">XOR ERASURE REDUNDANCY</span>
              <span className="text-[9px] text-cosmic-400">Generiert Paritätsstränge (4+1 Gruppe)</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={useXORRedundancy}
                onChange={(e) => setUseXORRedundancy(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-cosmic-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-cosmic-100 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cosmic-500"></div>
            </label>
          </div>

          {/* Fragment Loss Rate Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-cosmic-300">STRAND-VERLUST (DILUTION)</span>
              <span className="text-rose-400 font-bold">{Math.round(lossRate * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="0.8"
              step="0.05"
              value={lossRate}
              onChange={(e) => setLossRate(parseFloat(e.target.value))}
              className="w-full accent-cosmic-500 cursor-pointer h-1.5 bg-cosmic-950 rounded-lg appearance-none"
            />
            <p className="text-[9px] text-cosmic-400 leading-none">
              Simuliert den Verlust von DNA-Tröpfchen beim Transport oder Lagerung.
            </p>
          </div>

          {/* Nucleotide Mutation Rate Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-mono">
              <span className="text-cosmic-300">NUKLEOTID-MUTATIONSRATE</span>
              <span className="text-rose-400 font-bold">{Math.round(mutationRate * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="0.1"
              step="0.01"
              value={mutationRate}
              onChange={(e) => setMutationRate(parseFloat(e.target.value))}
              className="w-full accent-cosmic-500 cursor-pointer h-1.5 bg-cosmic-950 rounded-lg appearance-none"
            />
            <p className="text-[9px] text-cosmic-400 leading-none">
              Wahrscheinlichkeit von Basenpaar-Mutationsfehlern beim Auslesen (SNPs).
            </p>
          </div>
        </div>

        {/* Info footer */}
        <div className="text-[10px] text-cosmic-400 bg-cosmic-950/30 p-2.5 rounded border border-cosmic-800/40 flex items-start gap-1.5">
          <Sliders className="w-3.5 h-3.5 uppercase mt-0.5 text-cosmic-300" />
          <span>
            Fehlerkorrektur-Limit: Ein einzelner XOR-Ring fängt bis zu <strong>1 fehlendes Fragment</strong> voll ab. Jede Mutation wird über die CRC-8-Zone sicher erkannt.
          </span>
        </div>
      </div>
    </div>
  );
}
