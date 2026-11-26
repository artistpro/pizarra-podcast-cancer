import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, onValue } from "firebase/database";
import type { BoardState } from "./types/board";
import { DEFAULT_BOARD_STATE, normalizeBoardState } from "./types/board";

const firebaseConfig = {
  apiKey: "AIzaSyDb6Ao14FwaFXrMhEm1jDQfUwW_KQF7m1M",
  authDomain: "pizarrapodcast-9d0cc.firebaseapp.com",
  databaseURL: "https://pizarrapodcast-9d0cc-default-rtdb.firebaseio.com",
  projectId: "pizarrapodcast-9d0cc",
  storageBucket: "pizarrapodcast-9d0cc.firebasestorage.app",
  messagingSenderId: "221614509108",
  appId: "1:221614509108:web:6b0a452d485d92a5258e61",
  measurementId: "G-MWZTE8Q95H"
};

let db: any = null;
try {
  const app = initializeApp(firebaseConfig);
  db = getDatabase(app);
} catch (e) {
  console.warn("Firebase no inicializado, usando almacenamiento local:", e);
}

export { db };

const STORAGE_KEY = "podcast_cancer_board_state_v4";

const isLocalPreview = typeof window !== 'undefined' && (
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1' ||
  window.location.port === '5173' ||
  window.location.port === '3000' ||
  window.location.hostname.startsWith('192.168.') ||
  window.location.hostname.startsWith('10.') ||
  window.location.hostname.startsWith('172.') ||
  window.location.hostname.startsWith('100.') ||
  window.location.search.includes('preview=local')
);

export const saveBoardState = async (state: BoardState): Promise<void> => {
  const normalized = normalizeBoardState(state);
  const stateWithTimestamp = {
    ...normalized,
    lastUpdated: Date.now()
  };

  // 1. Sanitización profunda: elimina cualquier clave undefined que pueda bloquear Firebase
  const cleanPayload = JSON.parse(JSON.stringify(stateWithTimestamp));

  localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanPayload));
  window.dispatchEvent(new CustomEvent("board_state_updated", { detail: cleanPayload }));

  // Si estamos en entorno local de pruebas, NO tocamos Firebase de producción
  if (isLocalPreview && !window.location.search.includes('publish_live=true')) {
    console.log("[PREVIEW LOCAL] Guardado exitoso únicamente en memoria local. Producción intacta.");
    return;
  }

  let savedSuccessfully = false;

  // 2. Intento vía Firebase Web SDK (WebSocket)
  if (db) {
    try {
      const boardRef = ref(db, "podcast_cancer/board_state");
      await set(boardRef, cleanPayload);
      savedSuccessfully = true;
    } catch (err) {
      console.warn("Firebase Web SDK set() fallo, usando fallback REST API directo:", err);
    }
  }

  // 3. Fallback Infalible: REST API directo (HTTP PUT a Firebase RTDB)
  if (!savedSuccessfully) {
    try {
      const resp = await fetch("https://pizarrapodcast-9d0cc-default-rtdb.firebaseio.com/podcast_cancer/board_state.json", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleanPayload)
      });
      if (resp.ok) {
        savedSuccessfully = true;
      } else {
        console.error("Fallo REST API Firebase:", resp.status, await resp.text());
      }
    } catch (restErr) {
      console.error("Error en petición REST a Firebase:", restErr);
    }
  }

  if (!savedSuccessfully) {
    throw new Error("No se pudo persistir el estado en Firebase.");
  }
};

export const subscribeBoardState = (callback: (state: BoardState) => void): (() => void) => {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem("podcast_cancer_board_state");
      localStorage.removeItem("podcast_cancer_board_state_v2");
      localStorage.removeItem("podcast_cancer_board_state_v3");
    } catch (e) {
      // Ignorar errores de localStorage restringido
    }
  }

  if (isLocalPreview && !window.location.search.includes('use_saved=true')) {
    localStorage.removeItem(STORAGE_KEY);
    callback(normalizeBoardState(DEFAULT_BOARD_STATE));
  } else {
    const localSaved = localStorage.getItem(STORAGE_KEY);
    if (localSaved) {
      try {
        const parsed = JSON.parse(localSaved);
        callback(normalizeBoardState(parsed));
      } catch {
        callback(normalizeBoardState(DEFAULT_BOARD_STATE));
      }
    } else {
      callback(normalizeBoardState(DEFAULT_BOARD_STATE));
    }
  }

  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue);
        callback(normalizeBoardState(parsed));
      } catch (err) {
        console.error("Error parseando storage:", err);
      }
    }
  };

  const handleCustomEvent = (e: any) => {
    if (e.detail) {
      callback(normalizeBoardState(e.detail));
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener("board_state_updated", handleCustomEvent);

  let unsubscribeFirebase = () => {};
  // En local preview, no nos conectamos a Firebase para permitir pruebas aisladas sin sobrescribir
  if (db && (!isLocalPreview || window.location.search.includes('connect_firebase=true'))) {
    const boardRef = ref(db, "podcast_cancer/board_state");
    unsubscribeFirebase = onValue(boardRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        const normalized = normalizeBoardState(val);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        callback(normalized);
      }
    });
  }

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("board_state_updated", handleCustomEvent);
    if (unsubscribeFirebase) unsubscribeFirebase();
  };
};

export const sendLiveAlert = async (alert: any): Promise<void> => {
  const cleanAlert = JSON.parse(JSON.stringify(alert));
  let sent = false;

  if (db) {
    try {
      const alertRef = ref(db, "podcast_cancer/live_alerts/latest");
      await set(alertRef, cleanAlert);
      sent = true;
    } catch (err) {
      console.warn("Fallo SDK enviando alerta, usando fallback REST:", err);
    }
  }

  if (!sent) {
    try {
      await fetch("https://pizarrapodcast-9d0cc-default-rtdb.firebaseio.com/podcast_cancer/live_alerts/latest.json", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleanAlert)
      });
    } catch (e) {
      console.error("Error en fallback REST de alerta:", e);
    }
  }
};

export const subscribeLiveAlert = (callback: (alert: any) => void): (() => void) => {
  if (!db) return () => {};
  const alertRef = ref(db, "podcast_cancer/live_alerts/latest");
  return onValue(alertRef, (snapshot) => {
    const val = snapshot.val();
    if (val) {
      callback(val);
    }
  });
};
