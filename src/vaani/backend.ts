import type {
  AccountProfile,
  BackendStatePayload,
  BillPaymentStatus,
  GeneratedBill,
  HarvestReminder,
  PersistedLedgerPayload,
} from '../types/vaani';

export const DEFAULT_ACCOUNT_PROFILE: AccountProfile = {
  ownerName: 'Manjunath Reddy',
  businessName: 'Bhoomi Shakti Farm & Agro Mart',
  role: 'farmer',
  phone: '98450-12345',
  location: 'Kolar / Bangarapet, Karnataka',
  gstin: '',
  upiId: 'bhoomishakti@ybl',
  upiPayeeName: 'Bhoomi Shakti Farm',
  phonePeQrDataUrl: '',
  qrMode: 'dynamic_upi',
  defaultAlertLeadHours: 12,
};

const OFFLINE_QUEUE_KEY = 'bs_vaani_offline_sync_queue_v1';

interface QueuedRequest {
  id: string;
  dedupeKey?: string;
  url: string;
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: string;
  queuedAt: string;
}

export interface SyncStatusSnapshot {
  synced: boolean;
  pendingCount: number;
  flushing: boolean;
}

type SyncListener = (status: SyncStatusSnapshot) => void;

const listeners = new Set<SyncListener>();
let currentSynced = true;
let isFlushing = false;

function readQueue(): QueuedRequest[] {
  try {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QueuedRequest[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeQueue(queue: QueuedRequest[]): void {
  try {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // ignore quota errors
  }
}

function notifyListeners(): void {
  const pendingCount = readQueue().length;
  const snapshot: SyncStatusSnapshot = {
    synced: currentSynced && pendingCount === 0,
    pendingCount,
    flushing: isFlushing,
  };
  listeners.forEach((fn) => fn(snapshot));
}

export function getSyncStatusSnapshot(): SyncStatusSnapshot {
  const pendingCount = readQueue().length;
  return {
    synced: currentSynced && pendingCount === 0,
    pendingCount,
    flushing: isFlushing,
  };
}

export function subscribeSyncStatus(listener: SyncListener): () => void {
  listeners.add(listener);
  listener(getSyncStatusSnapshot());
  return () => {
    listeners.delete(listener);
  };
}

function enqueueRequest(req: Omit<QueuedRequest, 'id' | 'queuedAt'>): void {
  const existing = readQueue();
  const filtered = req.dedupeKey
    ? existing.filter((item) => item.dedupeKey !== req.dedupeKey)
    : existing;
  filtered.push({
    ...req,
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    queuedAt: new Date().toISOString(),
  });
  writeQueue(filtered);
  currentSynced = false;
  notifyListeners();
}

export async function flushOfflineQueue(): Promise<boolean> {
  if (isFlushing) return false;
  const queue = readQueue();
  if (queue.length === 0) {
    if (!currentSynced) {
      currentSynced = true;
      notifyListeners();
    }
    return true;
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return false;
  }

  isFlushing = true;
  notifyListeners();

  const remaining: QueuedRequest[] = [];
  let failed = false;

  for (const item of queue) {
    if (failed) {
      remaining.push(item);
      continue;
    }
    try {
      const res = await fetch(item.url, {
        method: item.method,
        headers: item.body ? { 'Content-Type': 'application/json' } : undefined,
        body: item.body,
      });
      if (!res.ok) {
        failed = true;
        remaining.push(item);
      }
    } catch {
      failed = true;
      remaining.push(item);
    }
  }

  writeQueue(remaining);
  isFlushing = false;
  currentSynced = remaining.length === 0;
  notifyListeners();
  return remaining.length === 0;
}

async function sendWithOfflineQueue(params: {
  url: string;
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  payload?: unknown;
  dedupeKey?: string;
}): Promise<boolean> {
  const body = params.payload !== undefined ? JSON.stringify(params.payload) : undefined;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    enqueueRequest({
      url: params.url,
      method: params.method,
      body,
      dedupeKey: params.dedupeKey,
    });
    return false;
  }

  try {
    const res = await fetch(params.url, {
      method: params.method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body,
    });
    if (!res.ok) {
      enqueueRequest({
        url: params.url,
        method: params.method,
        body,
        dedupeKey: params.dedupeKey,
      });
      return false;
    }
    currentSynced = true;
    notifyListeners();
    if (readQueue().length > 0) {
      void flushOfflineQueue();
    }
    return true;
  } catch {
    enqueueRequest({
      url: params.url,
      method: params.method,
      body,
      dedupeKey: params.dedupeKey,
    });
    return false;
  }
}

export function installOfflineQueueAutoFlush(): () => void {
  if (typeof window === 'undefined') return () => {};
  const onOnline = () => {
    void flushOfflineQueue();
  };
  window.addEventListener('online', onOnline);
  const timer = window.setInterval(() => {
    if (readQueue().length > 0 && navigator.onLine) {
      void flushOfflineQueue();
    }
  }, 20000);
  return () => {
    window.removeEventListener('online', onOnline);
    window.clearInterval(timer);
  };
}

export async function fetchBackendState(): Promise<{
  data: BackendStatePayload | null;
  synced: boolean;
}> {
  try {
    const res = await fetch('/api/state');
    if (!res.ok) {
      currentSynced = false;
      notifyListeners();
      return { data: null, synced: false };
    }
    const data = (await res.json()) as BackendStatePayload;
    currentSynced = true;
    notifyListeners();
    if (readQueue().length > 0) {
      void flushOfflineQueue();
    }
    return { data, synced: true };
  } catch {
    currentSynced = false;
    notifyListeners();
    return { data: null, synced: false };
  }
}

export async function saveAccountProfileApi(account: AccountProfile): Promise<boolean> {
  return sendWithOfflineQueue({
    url: '/api/account',
    method: 'PUT',
    payload: account,
    dedupeKey: 'PUT:/api/account',
  });
}

export async function createBillApi(bill: GeneratedBill): Promise<boolean> {
  return sendWithOfflineQueue({
    url: '/api/bills',
    method: 'POST',
    payload: bill,
    dedupeKey: `POST:/api/bills:${bill.id}`,
  });
}

export async function updateBillStatusApi(
  billId: string,
  paymentStatus: BillPaymentStatus,
  paidAt?: string,
): Promise<boolean> {
  return sendWithOfflineQueue({
    url: `/api/bills/${encodeURIComponent(billId)}`,
    method: 'PATCH',
    payload: { paymentStatus, paidAt },
    dedupeKey: `PATCH:/api/bills:${billId}`,
  });
}

export async function createHarvestReminderApi(reminder: HarvestReminder): Promise<boolean> {
  return sendWithOfflineQueue({
    url: '/api/harvest-reminders',
    method: 'POST',
    payload: reminder,
    dedupeKey: `POST:/api/harvest:${reminder.id}`,
  });
}

export async function updateHarvestReminderApi(
  reminderId: string,
  patch: Partial<HarvestReminder>,
): Promise<boolean> {
  return sendWithOfflineQueue({
    url: `/api/harvest-reminders/${encodeURIComponent(reminderId)}`,
    method: 'PATCH',
    payload: patch,
    dedupeKey: `PATCH:/api/harvest:${reminderId}`,
  });
}

export async function deleteHarvestReminderApi(reminderId: string): Promise<boolean> {
  return sendWithOfflineQueue({
    url: `/api/harvest-reminders/${encodeURIComponent(reminderId)}`,
    method: 'DELETE',
    dedupeKey: `DELETE:/api/harvest:${reminderId}`,
  });
}

export async function syncLedgerToBackendApi(ledger: PersistedLedgerPayload): Promise<boolean> {
  return sendWithOfflineQueue({
    url: '/api/ledger',
    method: 'PUT',
    payload: ledger,
    dedupeKey: 'PUT:/api/ledger',
  });
}
