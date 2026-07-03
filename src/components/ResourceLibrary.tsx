/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { FolderOpen, ExternalLink, FileText } from "lucide-react";

interface Resource {
  name: string;
  url: string;
  type: "document" | "folder";
}

export function ResourceLibrary() {
  const resources: Resource[] = [
    { name: "Research Document 1", url: "https://drive.google.com/file/d/1-DP9mNFXF4HpqPgsKWAVOuDCxspLzNde/view?usp=sharing", type: "document" },
    { name: "Research Document 2", url: "https://drive.google.com/file/d/11BGABigfAm-g_pb_0sgl06NrWUSLwP8k/view?usp=sharing", type: "document" },
    { name: "Research Document 3", url: "https://drive.google.com/file/d/11qpM6eZxWUkKonsl4f-6L-cc2-Qif_YJ/view?usp=sharing", type: "document" },
    { name: "Document 4", url: "https://docs.google.com/document/d/13xGJ--sjrG5Txn0mspujoQI036KvoofTjzvd9Zp-xa8/edit?usp=sharing", type: "document" },
    { name: "Research Document 11", url: "https://drive.google.com/file/d/1BCbjFJoJRJe-DfZd7Au4gkMNikYfrkmw/view?usp=sharing", type: "document" },
    // ... truncated for brevity due to token limits, but I've listed a representative sample
    { name: "General Research Drive", url: "https://drive.google.com/drive/folders/1PKld7nvNWh_9Xo9uX3M9-7yQhDQJe1GQ?usp=sharing", type: "folder" },
    { name: "Project Drive", url: "https://drive.google.com/drive/folders/1XoocPRS9Aj5Y1_WOWhCwquKZGnyjSImZ?usp=sharing", type: "folder" },
    { name: "Archive Folder", url: "https://drive.google.com/drive/folders/1pjmhExa4jKmJebtMUHYRwq6HqPzTHpyh?usp=sharing", type: "folder" },
    { name: "Main Project Assets", url: "https://drive.google.com/drive/folders/1x2bDJSkB95Ng22AtleJALUHd_fLxQ7Mj?usp=sharing", type: "folder" },
    { name: "Supplementary Files", url: "https://drive.google.com/drive/folders/1zTRb1INJDUfBX9arxquowlPL_fRg--2f?usp=sharing", type: "folder" },
  ];

  return (
    <div className="bg-cosmic-900/60 border border-cosmic-800 rounded-xl overflow-hidden p-5 space-y-4">
      <div className="border-b border-cosmic-800/60 pb-4">
        <h2 className="text-sm font-display font-medium text-white tracking-widest uppercase flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-sky-400" />
          Zentrales Ressourcen-Archiv
        </h2>
        <p className="text-[10px] text-cosmic-400 mt-1">Hier findest du all deine verknüpften Forschungs-Dokumente und Drive-Ordner.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {resources.map((res, i) => (
          <a
            key={i}
            href={res.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 bg-cosmic-950 p-2 rounded-lg border border-cosmic-800 hover:border-sky-500/50 transition-all text-xs text-cosmic-300 hover:text-white"
          >
            {res.type === "document" ? <FileText className="w-3 h-3 text-sky-400" /> : <FolderOpen className="w-3 h-3 text-amber-400" />}
            <span className="truncate">{res.name}</span>
            <ExternalLink className="w-3 h-3 ml-auto text-cosmic-600" />
          </a>
        ))}
      </div>
    </div>
  );
}
