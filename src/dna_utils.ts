/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * DNA Matrix Bio-Informatic Encoding Engine (v0.5)
 * Follows Goldman et al. (2013) trinary rotation rotation rules
 * and introduces addressed oligos, CRC-8 validation, and XOR erasure coding.
 */

// Simple CRC-8 function with generator polynomial x^8 + x^2 + x + 1 (0x07)
export function computeCRC8(data: number[]): number {
  let crc = 0x00;
  for (const byte of data) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) {
      if ((crc & 0x80) !== 0) {
        crc = ((crc << 1) ^ 0x07) & 0xff;
      } else {
        crc = (crc << 1) & 0xff;
      }
    }
  }
  return crc;
}

// Map bases to indices for rotation calculations
export const BASE_TO_INDEX: Record<string, number> = { A: 0, C: 1, G: 2, T: 3 };
export const INDEX_TO_BASE = ["A", "C", "G", "T"];

// Goldman standard transition tables
// Current base with trit (0, 1, 2) maps to next base
export const GOLDMAN_TRANSITION: Record<string, string[]> = {
  A: ["C", "G", "T"],
  C: ["G", "T", "A"],
  G: ["T", "A", "C"],
  T: ["A", "C", "G"],
};

// Inverse transition: (prevBase, nextBase) -> trit
export function getTritFromTransition(prev: string, next: string): number {
  const choices = GOLDMAN_TRANSITION[prev];
  if (!choices) return 0;
  const idx = choices.indexOf(next);
  return idx === -1 ? 0 : idx;
}

// Helper to convert byte array to trit array (6 trits per byte)
export function bytesToTrits(bytes: Uint8Array): number[] {
  const trits: number[] = [];
  for (let i = 0; i < bytes.length; i++) {
    const byte = bytes[i];
    // Decompose into 6 trits
    let temp = byte;
    for (let j = 0; j < 6; j++) {
      trits.push(temp % 3);
      temp = Math.floor(temp / 3);
    }
  }
  return trits;
}

// Helper to convert trit array back to byte array
export function tritsToBytes(trits: number[]): number[] {
  const bytes: number[] = [];
  // Each byte is exactly 6 trits
  for (let i = 0; i < trits.length; i += 6) {
    let byte = 0;
    for (let j = 5; j >= 0; j--) {
      const trit = trits[i + j] ?? 0;
      byte = byte * 3 + trit;
    }
    bytes.push(byte);
  }
  return bytes;
}

// Converts a small integer index to exactly 6 trits (supports index 0 up to 728)
export function indexToTrits(index: number): number[] {
  const trits: number[] = [];
  let temp = index;
  for (let j = 0; j < 6; j++) {
    trits.push(temp % 3);
    temp = Math.floor(temp / 3);
  }
  return trits;
}

// Converts a 6-trit sequence back to an index integer
export function tritsToIndex(trits: number[]): number {
  let index = 0;
  for (let j = 5; j >= 0; j--) {
    const trit = trits[j] ?? 0;
    index = index * 3 + trit;
  }
  return index;
}

// Interface of an Oligo (DNA Fragment)
export interface Oligo {
  id: string;          // Unique ID
  logicalIndex: number; // Index of the data frame (or parity indicator)
  isXORParity: boolean; // Is it a redundant parity oligo?
  rawBytes: number[];   // Store original payload bytes for visualization/parity calculations
  trits: number[];      // Index trits + Payload trits + Parity trits
  sequence: string;     // DNA Sequence (e.g. "ACGTACGT...")
  gcContent: number;    // GC Content %
  hasHomopolymers: boolean; // Does the sequence violate biological limits?
  mutatedAt?: number[];  // Indices of bases mutated during simulation
  crcPassed?: boolean;  // Did it pass CRC during decoding?
}

/**
 * Encodes text into a pool of addressed Oligos with optional XOR parity.
 * Each standard oligo stores:
 *   - [Index Trits] (6 trits = max index 728)
 *   - [Payload Trits] (6 trits * PayloadSizeInBytes)
 *   - [Parity Trits] (6 trits computed from CRC-8 of Index + Payload)
 */
export function encode(
  text: string,
  useXORRedundancy: boolean = true,
  payloadSizeBytes: number = 8 // Number of bytes in each standard fragment payload
): Oligo[] {
  const encoder = new TextEncoder();
  const rawBytes = encoder.encode(text);
  const totalLength = rawBytes.length;

  // Chunk the raw bytes into packets
  const dataPackets: number[][] = [];
  for (let i = 0; i < totalLength; i += payloadSizeBytes) {
    const end = Math.min(i + payloadSizeBytes, totalLength);
    const packet: number[] = [];
    for (let j = i; j < end; j++) {
      packet.push(rawBytes[j]);
    }
    // Pad with zeroes if needed
    while (packet.length < payloadSizeBytes) {
      packet.push(0);
    }
    dataPackets.push(packet);
  }

  // Create the standard oligos
  const oligos: Oligo[] = [];
  
  // Create packages with indices
  for (let i = 0; i < dataPackets.length; i++) {
    const payload = dataPackets[i];
    const indexBytes = [i]; // Simple index representation
    // CRC-8 check over [Index, ...Payload]
    const checkSumInput = [...indexBytes, ...payload];
    const crc8Val = computeCRC8(checkSumInput);

    // Build the trit representation
    // 6 trits for index + (6 * payloadSizeBytes) for payload + 6 trits for CRC-8
    const indexTrits = indexToTrits(i);
    const payloadTrits = bytesToTrits(new Uint8Array(payload));
    const crcTrits = indexToTrits(crc8Val); // CRC-8 fits in 1 byte, which converts to 6 trits perfectly

    const combinedTrits = [...indexTrits, ...payloadTrits, ...crcTrits];
    
    // Convert trits to DNA Sequence using Goldman rotation
    // We start with a deterministic starting base based on index parity to distribute GC contents stably:
    let prevBase = "A";
    let sequence = "";
    for (const trit of combinedTrits) {
      const nextBase = GOLDMAN_TRANSITION[prevBase][trit];
      sequence += nextBase;
      prevBase = nextBase;
    }

    const { gc, homopolymer } = analyzeSequence(sequence);

    oligos.push({
      id: `data-${i}`,
      logicalIndex: i,
      isXORParity: false,
      rawBytes: payload,
      trits: combinedTrits,
      sequence,
      gcContent: gc,
      hasHomopolymers: homopolymer,
    });
  }

  // If XOR Redundancy is enabled, create parity fragments
  // We place a Parity Oligo for every group of up to 4 oligos
  const redundancyGroupSize = 4;
  const parityOligos: Oligo[] = [];

  if (useXORRedundancy && oligos.length > 0) {
    const numGroups = Math.ceil(oligos.length / redundancyGroupSize);
    for (let g = 0; g < numGroups; g++) {
      const startIdx = g * redundancyGroupSize;
      const endIdx = Math.min(startIdx + redundancyGroupSize, oligos.length);
      const groupOligos = oligos.slice(startIdx, endIdx);

      // XOR payload bytes
      const parityPayload = new Array(payloadSizeBytes).fill(0);
      for (const oligo of groupOligos) {
        for (let b = 0; b < payloadSizeBytes; b++) {
          parityPayload[b] ^= oligo.rawBytes[b];
        }
      }

      // Parity index corresponds to "group parity identifier" (e.g. 1000 + g)
      const parityIndexValue = 1000 + g;
      const indexBytes = [parityIndexValue & 0xff];
      const checkSumInput = [...indexBytes, ...parityPayload];
      const crc8Val = computeCRC8(checkSumInput);

      const indexTrits = indexToTrits(parityIndexValue);
      const payloadTrits = bytesToTrits(new Uint8Array(parityPayload));
      const crcTrits = indexToTrits(crc8Val);

      const combinedTrits = [...indexTrits, ...payloadTrits, ...crcTrits];

      let prevBase = "G"; // Differentiate start seed base
      let sequence = "";
      for (const trit of combinedTrits) {
        const nextBase = GOLDMAN_TRANSITION[prevBase][trit];
        sequence += nextBase;
        prevBase = nextBase;
      }

      const { gc, homopolymer } = analyzeSequence(sequence);

      parityOligos.push({
        id: `parity-${g}`,
        logicalIndex: parityIndexValue,
        isXORParity: true,
        rawBytes: parityPayload,
        trits: combinedTrits,
        sequence,
        gcContent: gc,
        hasHomopolymers: homopolymer,
      });
    }
  }

  return [...oligos, ...parityOligos];
}

// Analyser for DNA Sequences (GC content and homopolymer count)
export function analyzeSequence(sequence: string) {
  if (sequence.length === 0) return { gc: 0, homopolymer: false };
  let gcs = 0;
  for (let i = 0; i < sequence.length; i++) {
    if (sequence[i] === "G" || sequence[i] === "C") {
      gcs++;
    }
  }

  // Homopolymer threshold check (more than 2 identical bases in a row, e.g. AAA, GGG)
  let homopolymer = false;
  let runLength = 1;
  for (let i = 1; i < sequence.length; i++) {
    if (sequence[i] === sequence[i - 1]) {
      runLength++;
      if (runLength > 2) {
        homopolymer = true;
      }
    } else {
      runLength = 1;
    }
  }

  return {
    gc: Math.round((gcs / sequence.length) * 100),
    homopolymer,
  };
}

/**
 * Simulates physical DNA sequencing by introducing loss (dilution) and mutations (SNPs).
 */
export function simulateEnvironment(
  pool: Oligo[],
  lossRate: number, // 0 to 1 ratio
  mutationRate: number // 0 to 1 ratio per nucleotide
): Oligo[] {
  const survivedPool: Oligo[] = [];

  for (const oligo of pool) {
    // 1. Check if the oligo survived dilution
    if (Math.random() < lossRate) {
      continue; // Diluted/lost!
    }

    // 2. Clone the oligo and mutate bases
    const cloned = JSON.parse(JSON.stringify(oligo)) as Oligo;
    cloned.mutatedAt = [];

    if (mutationRate > 0) {
      let sequenceArr = cloned.sequence.split("");
      for (let j = 0; j < sequenceArr.length; j++) {
        if (Math.random() < mutationRate) {
          const originalBase = sequenceArr[j];
          const alternates = ["A", "C", "G", "T"].filter((b) => b !== originalBase);
          const mutatedBase = alternates[Math.floor(Math.random() * alternates.length)];
          sequenceArr[j] = mutatedBase;
          cloned.mutatedAt.push(j);
        }
      }
      cloned.sequence = sequenceArr.join("");
      // RE-analyze mutated properties
      const { gc, homopolymer } = analyzeSequence(cloned.sequence);
      cloned.gcContent = gc;
      cloned.hasHomopolymers = homopolymer;
    }

    survivedPool.push(cloned);
  }

  return survivedPool;
}

/**
 * Decodes oligos back into text.
 * Performs error checking using CRC-8, uses XOR parity groups to recover missing oligos.
 */
export interface DecodeResult {
  text: string;
  reconstructionSuccess: boolean;
  recoveryLog: string[];
  recoveredOligos: Oligo[];
}

export function decode(
  receivedPool: Oligo[],
  originalNumDataPackets: number,
  useXORRedundancy: boolean = true,
  payloadSizeBytes: number = 8
): DecodeResult {
  const log: string[] = [];
  const validDataMap = new Map<number, number[]>(); // logicalIndex -> payloadBytes
  const redundancyGroupSize = 4;
  
  // Track status of received oligos (both data and parity)
  const allReceivedMap = new Map<number, Oligo>();

  log.push(`Decoding started. Emitting sequencer results on ${receivedPool.length} received fragments.`);

  // Stage 1: Decode each received oligo sequence back to integer trits, and unpack
  for (const oligo of receivedPool) {
    // Reverse Goldman rotation
    const sequence = oligo.sequence;
    const decodedTrits: number[] = [];

    // First base is anchored based on the oligo's original starting base
    // Data starts with anchor "A", Parity with anchor "G"
    let prevBase = oligo.isXORParity ? "G" : "A";
    
    let ok = true;
    for (let c = 0; c < sequence.length; c++) {
      const nextBase = sequence[c];
      const choices = GOLDMAN_TRANSITION[prevBase];
      if (!choices) {
        ok = false;
        break;
      }
      const trit = choices.indexOf(nextBase);
      if (trit === -1) {
        ok = false;
        break;
      }
      decodedTrits.push(trit);
      prevBase = nextBase;
    }

    if (!ok) {
      log.push(`🛑 Fragment with id ${oligo.id} has invalid sequence transition. Discarded.`);
      continue;
    }

    // Parse the fields
    // [Index: 6 trits] [Payload: 6 * payloadSize] [CRC: 6 trits]
    const indexTrits = decodedTrits.slice(0, 6);
    const payloadTrits = decodedTrits.slice(6, 6 + 6 * payloadSizeBytes);
    const crcTrits = decodedTrits.slice(6 + 6 * payloadSizeBytes, 12 + 6 * payloadSizeBytes);

    const decodedIndex = tritsToIndex(indexTrits);
    const decodedPayload = tritsToBytes(payloadTrits);
    const decodedCRC = tritsToIndex(crcTrits);

    // Compute original CRC check
    const indexByteRep = oligo.isXORParity ? [decodedIndex & 0xff] : [decodedIndex];
    const checksumInput = [...indexByteRep, ...decodedPayload];
    const computedCRC = computeCRC8(checksumInput);

    oligo.logicalIndex = decodedIndex;
    oligo.rawBytes = decodedPayload;

    if (computedCRC === decodedCRC) {
      oligo.crcPassed = true;
      allReceivedMap.set(decodedIndex, oligo);
      if (!oligo.isXORParity) {
        validDataMap.set(decodedIndex, decodedPayload);
      }
    } else {
      oligo.crcPassed = false;
      log.push(`⚠️ CRC mismatch on Fragment Index ${decodedIndex}. Parity: ${decodedCRC} vs Computed: ${computedCRC}. Base mutational damage detected!`);
    }
  }

  // Stage 2: Perform XOR erasure restoration
  const maxGroups = Math.ceil(originalNumDataPackets / redundancyGroupSize);
  
  if (useXORRedundancy) {
    log.push(`System checks: XOR Redundancy active. Running correction logic across ${maxGroups} parity frames.`);

    for (let g = 0; g < maxGroups; g++) {
      const startIdx = g * redundancyGroupSize;
      const endIdx = Math.min(startIdx + redundancyGroupSize, originalNumDataPackets);
      const groupDataIndices: number[] = [];
      const missingIndices: number[] = [];

      for (let idx = startIdx; idx < endIdx; idx++) {
        groupDataIndices.push(idx);
        if (!validDataMap.has(idx)) {
          missingIndices.push(idx);
        }
      }

      const parityIndex = 1000 + g;
      const parityOligo = allReceivedMap.get(parityIndex);

      if (missingIndices.length === 1 && parityOligo) {
        // EXACTLY one data block is missing and we have the parity block!
        // We can fully reconstruct the missing block!
        const missingIdx = missingIndices[0];
        log.push(`🔧 XOR Recovery: Oligo #${missingIdx} is missing/corrupted in Group ${g}. Parity blocks are healthy! Reconstructing...`);

        const restoredPayload = [...parityOligo.rawBytes];
        // XOR with the remaining healthy blocks in the group
        for (const idx of groupDataIndices) {
          if (idx !== missingIdx) {
            const healthyBytes = validDataMap.get(idx)!;
            for (let b = 0; b < payloadSizeBytes; b++) {
              restoredPayload[b] ^= healthyBytes[b];
            }
          }
        }

        // Save restored block
        validDataMap.set(missingIdx, restoredPayload);
        log.push(`✅ Successfully restored Segment #${missingIdx} using XOR group parity.`);
      } else if (missingIndices.length > 1) {
        log.push(`❌ Erasure failure in Group ${g}: Multiple segments (${missingIndices.join(", ")}) are lost. Single XOR parity is mathematically insufficient for recovery.`);
      } else if (missingIndices.length === 1 && !parityOligo) {
        log.push(`❌ Erasure failure in Group ${g}: Segment #${missingIndices[0]} is lost, and Group Parity Oligo #${parityIndex} is also lost.`);
      }
    }
  }

  // Check if we recovered 100% of standard oligos
  let reconstructionSuccess = true;
  const assembledBytes: number[] = [];

  for (let idx = 0; idx < originalNumDataPackets; idx++) {
    const payload = validDataMap.get(idx);
    if (payload) {
      assembledBytes.push(...payload);
    } else {
      reconstructionSuccess = false;
      log.push(`🛑 Reconstruction failed: Missing block #${idx}. Cannot reassemble document.`);
    }
  }

  // Decode byte array back into string, stripping any trailing pad zeroes or parsing precisely
  let text = "";
  if (reconstructionSuccess) {
    try {
      const decoder = new TextDecoder("utf-8");
      // Convert to Uint8Array first
      const uint8Bytes = new Uint8Array(assembledBytes);
      // Clean trailing 0 characters which are just padding
      let endIdx = uint8Bytes.length;
      while (endIdx > 0 && uint8Bytes[endIdx - 1] === 0) {
        endIdx--;
      }
      text = decoder.decode(uint8Bytes.slice(0, endIdx));
      log.push(`🎉 Decode successful! Assembled ${assembledBytes.length} bytes back into a pristine digital stream.`);
    } catch (e: any) {
      log.push(`🛑 Error during string conversion: ${e.message}`);
      reconstructionSuccess = false;
    }
  }

  // Gather up list of oligos representing current state for review
  const finalLogPool: Oligo[] = Array.from(allReceivedMap.values());

  return {
    text,
    reconstructionSuccess,
    recoveryLog: log,
    recoveredOligos: finalLogPool,
  };
}
