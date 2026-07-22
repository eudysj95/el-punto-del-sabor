import { createContext, useState, useEffect, useCallback, useRef } from "react";
import { API_BASE_URL } from "../config";

const OFFLINE_QUEUE_KEY = "panaderia-fiado-offline-queue";

// --- Offline queue helpers ---

function generateUUID() {
  return crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

function loadOfflineQueue() {
  try {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveOfflineQueue(queue) {
  try {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // localStorage unavailable
  }
}

// --- Context ---

export const FiadoContext = createContext(null);

export function FiadoProvider({ children }) {
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [offlineQueue, setOfflineQueue] = useState(loadOfflineQueue);
  const [syncing, setSyncing] = useState(false);

  // Ref to avoid stale closures in interval/sync callbacks
  const offlineQueueRef = useRef(offlineQueue);
  offlineQueueRef.current = offlineQueue;

  // Persist queue to localStorage whenever it changes
  useEffect(() => {
    saveOfflineQueue(offlineQueue);
  }, [offlineQueue]);

  // --- API helpers ---

  const apiFetch = useCallback(async (url, options = {}) => {
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Error ${res.status}: ${text || res.statusText}`);
    }

    return res.json();
  }, []);

  // --- Data fetching ---

  const fetchAccounts = useCallback(async (type) => {
    const qs = type ? `?type=${type}` : "";
    return apiFetch(`${API_BASE_URL}/accounts${qs}`);
  }, [apiFetch]);

  const fetchTransactions = useCallback(async (accountId) => {
    const qs = accountId ? `?account=${accountId}` : "";
    return apiFetch(`${API_BASE_URL}/transactions${qs}`);
  }, [apiFetch]);

  const fetchAccountBalance = useCallback(async (accountId) => {
    const data = await apiFetch(`${API_BASE_URL}/accounts/${accountId}`);
    return data.balance ?? 0;
  }, [apiFetch]);

  // --- Initial load ---

  const doFetchAll = useCallback(async () => {
    const [accountsData, transactionsData] = await Promise.all([
      fetchAccounts(),
      fetchTransactions(),
    ]);
    setAccounts(accountsData);
    setTransactions(transactionsData);
  }, [fetchAccounts, fetchTransactions]);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        await doFetchAll();
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => { cancelled = true; };
  }, [doFetchAll]);

  // --- Refresh ---

  const refreshData = useCallback(async () => {
    setError(null);
    try {
      await doFetchAll();
    } catch (err) {
      setError(err.message);
    }
  }, [doFetchAll]);

  // --- Offline queue: enqueue ---

  const enqueueTransaction = useCallback((payload) => {
    const entry = {
      id: generateUUID(),
      payload,
      createdAt: new Date().toISOString(),
    };
    setOfflineQueue((prev) => [...prev, entry]);
    return entry.id;
  }, []);

  // --- Offline queue: sync ---

  const syncOfflineQueue = useCallback(async () => {
    const queue = offlineQueueRef.current;
    if (queue.length === 0) return;

    setSyncing(true);
    const failed = [];

    for (const entry of queue) {
      try {
        await apiFetch(`${API_BASE_URL}/transactions`, {
          method: "POST",
          body: JSON.stringify(entry.payload),
        });
      } catch {
        failed.push(entry);
      }
    }

    setOfflineQueue(failed);
    setSyncing(false);

    // Refresh data after sync to pick up server-side computed balances
    if (failed.length < queue.length) {
      await doFetchAll();
    }

    return { synced: queue.length - failed.length, failed: failed.length };
  }, [apiFetch, doFetchAll]);

  // --- Online detection + auto-sync ---

  useEffect(() => {
    function handleOnline() {
      syncOfflineQueue();
    }

    window.addEventListener("online", handleOnline);

    // Sync on mount if online and queue has items
    if (navigator.onLine && offlineQueueRef.current.length > 0) {
      syncOfflineQueue();
    }

    return () => window.removeEventListener("online", handleOnline);
  }, [syncOfflineQueue]);

  return (
    <FiadoContext.Provider
      value={{
        accounts,
        transactions,
        loading,
        error,
        offlineQueue,
        syncing,
        fetchAccounts,
        fetchTransactions,
        fetchAccountBalance,
        refreshData,
        enqueueTransaction,
        syncOfflineQueue,
      }}
    >
      {children}
    </FiadoContext.Provider>
  );
}
