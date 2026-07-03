/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import { 
  googleSignIn, 
  logout, 
  initAuth, 
  savePool, 
  fetchPools, 
  deletePool, 
  SavedPool, 
  loadPickerAPI, 
  uploadToDrive, 
  downloadFromDrive 
} from "../firebase";
import { User } from "firebase/auth";
import { 
  Cloud, 
  Database, 
  FolderOpen, 
  FileUp, 
  FileDown, 
  User as UserIcon, 
  LogOut, 
  Trash2, 
  Loader2, 
  CheckCircle2, 
  AlertTriangle,
  HardDrive,
  FolderHeart
} from "lucide-react";
import { Oligo } from "../dna_utils";

declare const google: any;

interface CloudIntegratorProps {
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
  originalOligos: Oligo[];
  onLoadSimulation: (data: {
    inputText: string;
    useXORRedundancy: boolean;
    payloadSizeBytes: number;
    lossRate: number;
    mutationRate: number;
  }) => void;
  reconstructionSuccess: boolean | null;
  decodedText: string;
}

export function CloudIntegrator({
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
  originalOligos,
  onLoadSimulation,
  reconstructionSuccess,
  decodedText,
}: CloudIntegratorProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  // Database states
  const [pools, setPools] = useState<SavedPool[]>([]);
  const [isLoadingPools, setIsLoadingPools] = useState(false);
  const [newPoolName, setNewPoolName] = useState("");
  const [isSavingPool, setIsSavingPool] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);
  const [dbSuccess, setDbSuccess] = useState<string | null>(null);

  // Google Drive states
  const [exportFileName, setExportFileName] = useState("dna_matrix_sequenz.txt");
  const [isExporting, setIsExporting] = useState(false);
  const [driveSuccess, setDriveSuccess] = useState<string | null>(null);
  const [isPickerLoading, setIsPickerLoading] = useState(false);

  // Track Auth state
  useEffect(() => {
    const unsub = initAuth(
      (currentUser, accessToken) => {
        setUser(currentUser);
        setToken(accessToken);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
      }
    );
    return () => unsub();
  }, []);

  // Fetch from Firestore when user changes
  useEffect(() => {
    if (user) {
      loadSavedPools();
    } else {
      setPools([]);
    }
  }, [user]);

  const loadSavedPools = async () => {
    if (!user) return;
    setIsLoadingPools(true);
    setDbError(null);
    try {
      const list = await fetchPools(user.uid);
      setPools(list || []);
    } catch (err: any) {
      setDbError("Verbindungsfehler beim Laden der Speicherpools.");
      console.error(err);
    } finally {
      setIsLoadingPools(false);
    }
  };

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setDbError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error("Login failed:", err);
      setDbError("Konfigurationsfehler: OAuth Scope-Freigabe wurde blockiert.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
  };

  // Firestore Saved Pools save handler
  const handleSavePool = async () => {
    if (!user) return;
    const nameToUse = newPoolName.trim() || `Simulation @ ${new Date().toLocaleTimeString()}`;
    setIsSavingPool(true);
    setDbError(null);
    setDbSuccess(null);

    try {
      // Package currently synthesized oligos
      const oligosSubset = originalOligos.map(o => ({
        id: o.id,
        sequence: o.sequence,
        isXORParity: o.isXORParity,
        mutatedAt: o.mutatedAt
      }));

      await savePool(user.uid, {
        name: nameToUse,
        inputText,
        payloadSizeBytes,
        useXORRedundancy,
        lossRate,
        mutationRate,
        oligosJson: JSON.stringify(oligosSubset),
        decodedText,
        reconstructionSuccess: reconstructionSuccess === true,
      });

      setNewPoolName("");
      setDbSuccess(`Erfolgreich im Speicherpool gespeichert: "${nameToUse}"`);
      await loadSavedPools();
      setTimeout(() => setDbSuccess(null), 4000);
    } catch (err: any) {
      setDbError("Sicherheitsfehler: Fehler beim Speichern oder Überqueren der Regeln.");
      console.error(err);
    } finally {
      setIsSavingPool(false);
    }
  };

  // Delete pooled run
  const handleDeletePool = async (e: React.MouseEvent, poolId: string, poolTitle: string) => {
    e.stopPropagation();
    if (!user) return;
    const confirmed = window.confirm(
      `Möchten Sie den gespeicherten DNA-Speicherpool "${poolTitle}" unwiderruflich löschen?`
    );
    if (!confirmed) return;

    setDbError(null);
    try {
      await deletePool(user.uid, poolId);
      setDbSuccess(`Pool gelöscht.`);
      await loadSavedPools();
      setTimeout(() => setDbSuccess(null), 2500);
    } catch (err: any) {
      setDbError("Regelverletzung bei Löschanweisung.");
      console.error(err);
    }
  };

  // Export Sequence list file directly to Google Drive
  const handleExportToDrive = async () => {
    if (!token) {
      setDbError("Google Drive Zugriffstoken fehlt. Bitte erneut einloggen.");
      return;
    }

    if (originalOligos.length === 0) {
      alert("Es gibt keine synthetisierten DNA-Stränge zum Exportieren. Bitte synthetisieren Sie zuerst.");
      return;
    }

    // Build visual DNA text content format
    let fileContent = `DNA-MATRIX-REINSEQUENZ-DATA-EXPORT\n`;
    fileContent += `==============================================\n`;
    fileContent += `Erstellungsdatum: ${new Date().toLocaleString()}\n`;
    fileContent += `Quelltext: ${inputText}\n`;
    fileContent += `XOR-Redundanz: ${useXORRedundancy ? "JA" : "NEIN"}\n`;
    fileContent += `Paketgröße: ${payloadSizeBytes} Bytes\n`;
    fileContent += `Verlustrate: ${lossRate * 100}%\n`;
    fileContent += `Mutationsrate: ${mutationRate * 100}%\n\n`;
    fileContent += `STRAND SEQUENZ DATEN-POOL:\n`;
    fileContent += `----------------------------------------------\n`;
    
    originalOligos.forEach((oligo, index) => {
      fileContent += `Strand #${index} [ID: ${oligo.id}] [XOR-Parität: ${oligo.isXORParity ? "JA" : "NEIN"}]:\n`;
      fileContent += `Sequence: 5'- ${oligo.sequence} -3'\n\n`;
    });

    setIsExporting(true);
    setDriveSuccess(null);
    setDbError(null);

    const safeName = exportFileName.endsWith(".txt") ? exportFileName : `${exportFileName}.txt`;

    try {
      const res = await uploadToDrive(safeName, fileContent, token);
      setDriveSuccess(`Datei "${safeName}" erfolgreich im Google Drive abgelegt! (File-ID: ${res.id})`);
      setTimeout(() => setDriveSuccess(null), 6000);
    } catch (err: any) {
      setDbError("Google Drive-Verbindungsfehler beim Hochladen.");
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  // Google Picker Interactive File Choice Trigger
  const handleOpenPicker = async () => {
    if (!token) {
      setDbError("Bitte melden Sie sich an, um Google Picker zu starten.");
      return;
    }

    setIsPickerLoading(true);
    setDbError(null);

    try {
      await loadPickerAPI();

      const pickerOrigin =
        window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
          ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
          : window.location.origin;

      const view = new google.picker.DocsView(google.picker.ViewId.DOCS)
        .setMimeTypes("text/plain");

      const picker = new google.picker.PickerBuilder()
        .addView(view)
        .setOAuthToken(token)
        .setOrigin(pickerOrigin)
        .setCallback(async (data: any) => {
          if (data.action === google.picker.Action.PICKED) {
            const pickedFile = data.docs[0];
            try {
              // Fetch text content
              const textData = await downloadFromDrive(pickedFile.id, token);
              
              // Try to find if this has encoded DNA sequence data or is raw text to encode
              if (textData.includes("Quelltext:") && textData.includes("Sequence: 5'-")) {
                // Parse source text out of exported file
                const match = textData.match(/Quelltext:\s*(.*)/);
                if (match && match[1]) {
                  setInputText(match[1].trim());
                  alert(`DNA-Sequenzdatei "${pickedFile.name}" geladen und dekodiert! Quelltext: "${match[1].trim()}"`);
                } else {
                  // Fallback: put raw sequence in if we can find any strings
                  const lines = textData.split("\n");
                  const sequenceLines = lines.filter(l => l.startsWith("Sequence:"));
                  if (sequenceLines.length > 0) {
                    alert(`Dateiinhalte geladen!`);
                  } else {
                    setInputText(textData.slice(0, 400));
                  }
                }
              } else {
                // Raw text file - load as input data directly
                setInputText(textData.slice(0, 400));
                alert(`Raw-Textdatei "${pickedFile.name}" wurde direkt als DNA-Datenquelle geladen.`);
              }
            } catch (err) {
              console.error(err);
              alert("Fehler beim Herunterladen des Dateiinhalts.");
            }
          }
        })
        .build();

      picker.setVisible(true);
    } catch (err) {
      console.error(err);
      setDbError("Google Picker konnte im Iframe nicht initialisiert werden.");
    } finally {
      setIsPickerLoading(false);
    }
  };

  return (
    <div className="bg-cosmic-900/60 border border-cosmic-800 rounded-xl p-5 space-y-6">
      
      {/* Top Banner/Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cosmic-800/60 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-cosmic-500/10 rounded-lg border border-cosmic-500/35 text-cosmic-400">
            <Cloud className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-display font-semibold text-white tracking-widest uppercase">
              🌌 DNA CLOUD MATRIX INTEGRATION
            </h3>
            <p className="text-[11px] text-cosmic-400">
              Synchronisiere deine Bioreaktor-Konfigurationen mit Firestore & Google Drive
            </p>
          </div>
        </div>

        {/* Auth status or login button */}
        {needsAuth ? (
          <div>
            <button
              onClick={handleLogin}
              disabled={isLoggingIn}
              className="flex items-center gap-2.5 px-3 py-1.5 bg-white text-gray-900 hover:bg-gray-100 rounded-lg font-sans font-medium text-xs border border-transparent shadow shadow-white/30 cursor-pointer disabled:opacity-50 transition-all active:scale-95"
            >
              {isLoggingIn ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-gray-600" />
              ) : (
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69c-.29 1.5-.1.84-2.8 2.65l4.31 3.32c2.53-2.3 3.54-5.6 3.54-7.82z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-4.31-3.32c-1.2.82-2.73 1.3-4.32 1.3-3.32 0-6.14-2.21-7.14-5.2l-4.46 3.46C2.68 21.4 6.94 24 12 24z" />
                  <path fill="#FBBC05" d="M4.86 13.87c-.25-.76-.39-1.57-.39-2.4 0-.83.14-1.64.39-2.4L.4 5.61C-.74 7.9 0 10.15 0 11.47s.17 2.15.53 3.38l4.33-2.98z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.6 4.6 1.8l3.43-3.43C17.94 1.19 15.24 0 12 0 6.94 0 2.68 5.6 2.68 5.6l4.46 3.46C8.14 6.96 10.96 4.75 12 4.75z" />
                </svg>
              )}
              <span>Mit Google anmelden</span>
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            {user && (
              <div className="flex items-center gap-2.5 bg-cosmic-950/80 px-2.5 py-1 rounded-lg border border-cosmic-800">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    referrerPolicy="no-referrer"
                    alt="avatar"
                    className="w-5 h-5 rounded-full"
                  />
                ) : (
                  <UserIcon className="w-4 h-4 text-cosmic-300" />
                )}
                <div className="flex flex-col text-left">
                  <span className="text-[10px] text-white font-semibold leading-none">
                    {user.displayName || "Gekoppelter Forscher"}
                  </span>
                  <span className="text-[8px] text-cosmic-400 font-mono">
                    {user.email}
                  </span>
                </div>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg bg-cosmic-950 hover:bg-rose-950/20 hover:border-rose-900/40 border border-cosmic-800 text-cosmic-300 hover:text-rose-450 transition-colors cursor-pointer"
              title="Abmelden"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Errors & Success Notifications wrapper */}
      {(dbError || dbSuccess || driveSuccess) && (
        <div className="space-y-2">
          {dbError && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
              <span>{dbError}</span>
            </div>
          )}
          {dbSuccess && (
            <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{dbSuccess}</span>
            </div>
          )}
          {driveSuccess && (
            <div className="p-3 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-300 text-xs flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-sky-400 shrink-0" />
              <span>{driveSuccess}</span>
            </div>
          )}
        </div>
      )}

      {/* Main cloud operations dashboard: Locked state if needs auth */}
      {needsAuth ? (
        <div className="h-[220px] rounded-xl bg-cosmic-950/50 flex flex-col items-center justify-center text-center p-6 border border-cosmic-800/50 space-y-3">
          <Database className="w-10 h-10 text-cosmic-600 animate-pulse" />
          <div className="space-y-1">
            <h4 className="text-xs font-mono font-bold text-cosmic-300 uppercase">
              🛰️ Cloud-Datenkopplung erforderlich
            </h4>
            <p className="text-[11px] text-cosmic-400 max-w-md leading-relaxed">
              Melde dich mit deinem Google-Konto an, um den biophysikalischen Speicherpool zu aktivieren. Du kannst unbegrenzt Sequenzen in der Cloud sichern und direkt aus deinem Google Drive Files laden.
            </p>
          </div>
          <button
            onClick={handleLogin}
            className="px-4 py-1.5 bg-cosmic-500 hover:bg-cosmic-450 border border-cosmic-400 text-white font-sans font-semibold text-xs rounded-lg cursor-pointer transition-all active:scale-[0.97]"
          >
            Sichere Verbindung aufbauen
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 leading-relaxed">
          
          {/* Section A: Firestore Persistence (Saved Pools) */}
          <div className="bg-cosmic-950/50 p-4 border border-cosmic-800 rounded-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-cosmic-800/80 pb-2">
              <FolderHeart className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-mono font-bold text-white uppercase">
                Persistentes DNA-Archiv (Firestore)
              </h4>
            </div>

            {/* Save Current run form */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-cosmic-400 block uppercase font-semibold">
                AKTUELLE SIMULATION SPEICHERN
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Z.B. DNA-Matrix Testlauf..."
                  value={newPoolName}
                  onChange={(e) => setNewPoolName(e.target.value)}
                  className="flex-grow bg-cosmic-950 border border-cosmic-800 text-cosmic-100 placeholder-cosmic-600 rounded-lg p-2 text-xs focus:outline-none focus:border-cosmic-500"
                />
                <button
                  onClick={handleSavePool}
                  disabled={isSavingPool}
                  className="px-3 py-2 bg-emerald-600 text-white hover:bg-emerald-500 font-semibold text-xs rounded-lg cursor-pointer flex items-center gap-1.5 active:scale-95 transition-all disabled:opacity-50 text-[11px]"
                >
                  {isSavingPool ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    "Sichern"
                  )}
                </button>
              </div>
            </div>

            {/* Pools list */}
            <div className="space-y-2 text-left">
              <span className="text-[10px] font-mono text-cosmic-400 block uppercase font-semibold">
                DEINE GESPEICHERTEN MODELLE ({pools.length})
              </span>
              
              {isLoadingPools ? (
                <div className="py-6 flex justify-center">
                  <Loader2 className="w-6 h-6 animate-spin text-cosmic-500" />
                </div>
              ) : pools.length === 0 ? (
                <p className="text-[11px] text-cosmic-500 font-mono py-4 text-center">
                  -- Keine gespeicherten Simulationen im Cloud-Archiv gefunden --
                </p>
              ) : (
                <div className="max-h-[160px] overflow-y-auto space-y-1.5 pr-1 scrollbar-thin scrollbar-thumb-cosmic-800">
                  {pools.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => onLoadSimulation({
                        inputText: item.inputText,
                        useXORRedundancy: item.useXORRedundancy,
                        payloadSizeBytes: item.payloadSizeBytes,
                        lossRate: item.lossRate,
                        mutationRate: item.mutationRate
                      })}
                      className="group p-2.5 rounded-lg bg-cosmic-900/40 border border-cosmic-800/80 hover:border-cosmic-500 hover:bg-cosmic-800/25 transition-all cursor-pointer flex items-center justify-between"
                    >
                      <div className="flex flex-col text-left">
                        <span className="text-[11px] text-cosmic-100 font-mono font-bold group-hover:text-white truncate max-w-[170px]">
                          {item.name}
                        </span>
                        <span className="text-[9px] text-cosmic-400 font-mono truncate max-w-[170px]">
                          Text: "{item.inputText}"
                        </span>
                        <div className="flex gap-2 text-[8px] font-mono text-cosmic-500 mt-1">
                          <span>XOR: {item.useXORRedundancy ? "An" : "Aus"}</span>
                          <span>Verlust: {Math.round(item.lossRate * 100)}%</span>
                          <span className={item.reconstructionSuccess ? "text-emerald-500" : "text-rose-500 font-semibold"}>
                            {item.reconstructionSuccess ? "✔ Intakt" : "✘ Defekt"}
                          </span>
                        </div>
                      </div>
                      
                      <button
                        onClick={(e) => handleDeletePool(e, item.id, item.name)}
                        className="p-1.5 rounded hover:bg-rose-500/10 text-cosmic-400 hover:text-rose-450 transition-colors"
                        title="Archiv löschen"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Section B: Google Drive & Google Picker */}
          <div className="bg-cosmic-950/50 p-4 border border-cosmic-800 rounded-xl space-y-4">
            <div className="flex items-center gap-2 border-b border-cosmic-800/80 pb-2">
              <HardDrive className="w-4 h-4 text-sky-400" />
              <h4 className="text-xs font-mono font-bold text-white uppercase">
                Google Drive & Picker Gateway
              </h4>
            </div>

            {/* Export File Form */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-cosmic-400 block uppercase font-semibold">
                DNA-STRÄNGE NACH GOOGLE DRIVE EXPORTIEREN
              </span>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Dateiname (z.B. sequenz.txt)"
                  value={exportFileName}
                  onChange={(e) => setExportFileName(e.target.value)}
                  className="flex-grow bg-cosmic-950 border border-cosmic-800 text-cosmic-100 placeholder-cosmic-600 rounded-lg p-2 text-xs focus:outline-none focus:border-cosmic-500"
                />
                <button
                  onClick={handleExportToDrive}
                  disabled={isExporting}
                  className="px-3 py-2 bg-sky-600 text-white hover:bg-sky-500 font-semibold text-xs rounded-lg cursor-pointer flex items-center gap-1.5 active:scale-95 transition-all disabled:opacity-50 text-[11px]"
                >
                  {isExporting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileUp className="w-3.5 h-3.5" />
                  )}
                  Export
                </button>
              </div>
              <p className="text-[9px] text-cosmic-450 leading-relaxed font-mono">
                Erstellt ein Textprotokoll mit allen 5' ➞ 3' biologischen Helixsequenzen, der Goldman-Trisymmetrie und den Paritätspaketen in eurem Drive.
              </p>
            </div>

            <div className="border-t border-cosmic-800/60 my-2"></div>

            {/* Import (Google Picker) triggers */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-cosmic-400 block uppercase font-semibold">
                DATEI IMPORTIEREN (GOOGLE PICKER)
              </span>
              <button
                onClick={handleOpenPicker}
                disabled={isPickerLoading}
                className="w-full py-2.5 bg-cosmic-800 hover:bg-cosmic-700 text-cosmic-100 rounded-lg text-xs font-mono font-bold tracking-wide border border-cosmic-700 transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
              >
                {isPickerLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-cosmic-400" />
                ) : (
                  <FolderOpen className="w-4 h-4 text-sky-400" />
                )}
                DATEI AUS GOOGLE DRIVE AUSWÄHLEN (PICKER)
              </button>
              <p className="text-[9px] text-cosmic-450 leading-relaxed font-mono text-center">
                Wähle ein beliebiges .txt-Dokument aus Drive. Die Software lädt es sofort als Basengrundlage in die Reinstufe.
              </p>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
