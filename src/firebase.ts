/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User, 
  signOut 
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  deleteDoc, 
  getDocFromServer,
  query,
  orderBy,
  serverTimestamp
} from "firebase/firestore";
import firebaseConfig from "../firebase-applet-config.json";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = (firebaseConfig as any).firestoreDatabaseId 
  ? getFirestore(app, (firebaseConfig as any).firestoreDatabaseId)
  : getFirestore(app);
export const auth = getAuth(app);

// Authentication Error & Response Types
export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

// Structured error throwing according to security guidelines
export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate database connection is online on load
export async function testConnection() {
  try {
    const testDoc = doc(db, "test", "connection");
    await getDocFromServer(testDoc);
    console.log("Firebase connection validated successfully.");
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration or connection.");
    }
  }
}

// Google OAuth setup and token caching (in-memory ONLY)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

const provider = new GoogleAuthProvider();
// Attach requested Google Drive & Picker Scopes for secure access with user consent
provider.addScope("https://www.googleapis.com/auth/drive.file");
provider.addScope("https://www.googleapis.com/auth/drive.metadata.readonly");
provider.addScope("https://www.googleapis.com/auth/drive.readonly");

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Failed to retrieve Google Auth access token.");
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error("Authentication error:", error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async (): Promise<string | null> => {
  return cachedAccessToken;
};

export const logout = async () => {
  try {
    await signOut(auth);
    cachedAccessToken = null;
  } catch (err) {
    console.error("Sign out error:", err);
  }
};

// Firestore Database Operations
export interface SavedPool {
  id: string;
  name: string;
  inputText: string;
  payloadSizeBytes: number;
  useXORRedundancy: boolean;
  lossRate: number;
  mutationRate: number;
  oligosJson: string;
  decodedText: string;
  reconstructionSuccess: boolean;
  createdAt: any;
  updatedAt: any;
}

export async function savePool(userId: string, poolData: Omit<SavedPool, "id" | "createdAt" | "updatedAt">): Promise<string> {
  const poolId = "pool_" + Date.now();
  const path = `users/${userId}/pools/${poolId}`;
  try {
    const docRef = doc(db, "users", userId, "pools", poolId);
    const payload = {
      ...poolData,
      ownerId: userId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(docRef, payload);
    return poolId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchPools(userId: string): Promise<SavedPool[]> {
  const path = `users/${userId}/pools`;
  try {
    const colRef = collection(db, "users", userId, "pools");
    const qSnapshot = await getDocs(colRef);
    const list: SavedPool[] = [];
    qSnapshot.forEach((docSnap) => {
      const d = docSnap.data();
      list.push({
        id: docSnap.id,
        name: d.name || "Unbenannt",
        inputText: d.inputText || "",
        payloadSizeBytes: d.payloadSizeBytes || 0,
        useXORRedundancy: d.useXORRedundancy || false,
        lossRate: d.lossRate || 0,
        mutationRate: d.mutationRate || 0,
        oligosJson: d.oligosJson || "[]",
        decodedText: d.decodedText || "",
        reconstructionSuccess: d.reconstructionSuccess || false,
        createdAt: d.createdAt,
        updatedAt: d.updatedAt,
      });
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deletePool(userId: string, poolId: string): Promise<void> {
  const path = `users/${userId}/pools/${poolId}`;
  try {
    const docRef = doc(db, "users", userId, "pools", poolId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// Google Picker Script & Loader Setup
let isPickerApiLoaded = false;

export function loadPickerAPI(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (isPickerApiLoaded) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://apis.google.com/js/api.js";
    script.onload = () => {
      (window as any).gapi.load("picker", {
        callback: () => {
          isPickerApiLoaded = true;
          resolve();
        },
        onerror: (err: any) => reject(new Error("Failed to load Google Picker: " + err)),
      });
    };
    script.onerror = () => reject(new Error("Failed to load Google JS API loader script."));
    document.body.appendChild(script);
  });
}

// Export sequence content directly to Google Drive as a file!
export async function uploadToDrive(fileName: string, content: string, token: string): Promise<any> {
  const metadata = {
    name: fileName,
    mimeType: "text/plain",
  };

  const fileBlob = new Blob([content], { type: "text/plain" });
  const form = new FormData();
  form.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
  form.append("file", fileBlob);

  const response = await fetch("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!response.ok) {
    const errMsg = await response.text();
    throw new Error("Failed to upload to Google Drive: " + errMsg);
  }

  return response.json();
}

// Download/Fetch content of a picked file from Google Drive using its fileId
export async function downloadFromDrive(fileId: string, token: string): Promise<string> {
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to download file from Google Drive.");
  }

  return response.text();
}
