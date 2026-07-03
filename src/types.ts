/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Oligo } from "./dna_utils";

export interface SimulatorState {
  inputText: string;
  payloadSizeBytes: number;
  useXORRedundancy: boolean;
  lossRate: number;      // 0 to 1
  mutationRate: number;  // 0 to 1
  oligos: Oligo[];       // Encoded oligos before environmental simulation
  activePool: Oligo[];   // Pool after loss and mutation simulation
  decodedText: string;
  reconstructionSuccess: boolean | null;
  recoveryLog: string[];
  selectedOligo: Oligo | null;
}

export const TEXT_PRESETS = [
  {
    name: "Ada Lovelace Zitat",
    text: "Das Gehirn der Maschine kann Gedanken nur so ausdrücken, wie die Biologie das Leben.",
  },
  {
    name: "Binär-Muster",
    text: "10101010 01010101 11110000 00001111 11001100 00110011",
  },
  {
    name: "DNA Speicher-Manifest",
    text: "DNA-Datenspeicherung überdauert Jahrtausende ohne Energie, kompakt verpackt im Kern des Lebens.",
  },
  {
    name: "Kurzer Test",
    text: "DNA Matrix v0.5",
  }
];
