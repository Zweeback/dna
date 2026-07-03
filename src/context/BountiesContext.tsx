/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState } from "react";
import { 
  Database,
  Cpu,
  AlertTriangle,
  FileText,
  Beaker,
  GitMerge
} from "lucide-react";

export interface Module {
  title: string;
  icon: any;
}

export interface Bounty {
  id: string;
  client: string;
  problem: string;
  bountyAmount: string;
  status: "OPEN" | "MATCHED" | "SOLVING";
  pipeline: Module[];
}

interface BountiesContextType {
  bounties: Bounty[];
  setBounties: React.Dispatch<React.SetStateAction<Bounty[]>>;
}

const BountiesContext = createContext<BountiesContextType | undefined>(undefined);

export const BountiesProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [bounties, setBounties] = useState<Bounty[]>([
    {
      id: "b1",
      client: "Biotech Innovation Prize 2026",
      problem: "Entwicklung skalierbarer In-Silico-Methoden zur Vorhersage von Off-Target-Effekten bei CRISPR.",
      bountyAmount: "€500k",
      status: "OPEN",
      pipeline: [
        { title: "Geno-Target-Map", icon: Database },
        { title: "gRNA-Scorer", icon: Cpu },
        { title: "Off-Target-Mapper", icon: AlertTriangle }
      ]
    },
    {
      id: "b2",
      client: "Global RNA Consortium",
      problem: "Optimierung der LNP-Zusammensetzung zur Verbesserung der intrazellulären mRNA-Freisetzung.",
      bountyAmount: "€950k",
      status: "SOLVING",
      pipeline: [
        { title: "RNA-Sequence-Data", icon: FileText },
        { title: "Stability-Predictor", icon: Beaker },
        { title: "Lipid-Optimizer", icon: Cpu }
      ]
    },
    {
      id: "b3",
      client: "Genomic Archive Foundation",
      problem: "Verbesserung der Fehlerraten bei der Rekonstruktion digitaler Daten aus synthetischer DNA.",
      bountyAmount: "€750k",
      status: "OPEN",
      pipeline: [
        { title: "Binary-File-Input", icon: Database },
        { title: "Encoding-Converter", icon: GitMerge },
        { title: "Stability-Analyzer", icon: Cpu }
      ]
    }
  ]);
  
  return (
    <BountiesContext.Provider value={{ bounties, setBounties }}>
      {children}
    </BountiesContext.Provider>
  );
};

export const useBounties = () => {
  const context = useContext(BountiesContext);
  if (!context) throw new Error("useBounties must be used within BountiesProvider");
  return context;
};
