import { useMemo } from 'react';
import { ActivityLogPayload } from '@/types/activity';
import { activityModel } from '@/services/models/activityModel';
import { API_URL } from '@/configs/api';

const STORAGE_KEY = 'anha.activity.queue';
const SESSION_KEY = 'anha.activity.session';
const BATCH_SIZE = 10;
const FLUSH_INTERVAL = 5000;

const serialize = (value: unknown) => {
  try {
    return JSON.stringify(value);
  } catch {
    return 'null';
  }
};

const deserialize = <T>(value: string | null): T | null => {
  if (!value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
};

const getSessionId = () => {
  if (typeof window === 'undefined') return null;
  let sessionId = sessionStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    sessionStorage.setItem(SESSION_KEY, sessionId);
  }
  return sessionId;
};

const getQueue = (): ActivityLogPayload[] => {
  if (typeof window === 'undefined') return [];
  return deserialize<ActivityLogPayload[]>(localStorage.getItem(STORAGE_KEY)) || [];
};

const setQueue = (queue: ActivityLogPayload[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, serialize(queue));
};

const getClientInfo = () => {
  if (typeof navigator === 'undefined') {
    return {
      browser: undefined,
      os: undefined,
      device_type: undefined,
    }
  }

  const userAgent = navigator.userAgent || ''
  const os = navigator.platform || undefined
  const deviceType = /mobile|android|iphone|ipad|ipod|windows phone/i.test(userAgent)
    ? 'mobile'
    : 'desktop'

  return {
    browser: userAgent,
    os,
    device_type: deviceType,
  }
}

const buildEvent = (
  event: Omit<ActivityLogPayload, 'session_id' | 'user_id'>,
  userId?: string | null,
): ActivityLogPayload => ({
  ...event,
  session_id: getSessionId() || 'unknown',
  user_id: userId || null,
  ...getClientInfo(),
});

let flushTimer: number | undefined;
let sharedQueue: ActivityLogPayload[] = [];

const flushQueue = async () => {
  if (typeof window === 'undefined') return;
  if (!sharedQueue.length) return;

  const payload = sharedQueue.slice();
  sharedQueue = [];
  setQueue(sharedQueue);

  try {
    await activityModel.batched({ activities: payload });
  } catch {
    sharedQueue = [...payload, ...sharedQueue];
    setQueue(sharedQueue);
  }
};

const scheduleFlush = () => {
  if (typeof window === 'undefined') return;
  if (flushTimer) window.clearTimeout(flushTimer);
  flushTimer = window.setTimeout(() => {
    flushQueue().catch(() => {})
  }, FLUSH_INTERVAL);
};

export const trackActivityEvent = (
  event: Omit<ActivityLogPayload, 'session_id' | 'user_id'>,
  userId?: string | null,
) => {
  const item = buildEvent(event, userId ?? null);
  sharedQueue = [...getQueue(), item];
  setQueue(sharedQueue);

  if (sharedQueue.length >= BATCH_SIZE) {
    flushQueue().catch(() => {})
  } else {
    scheduleFlush();
  }
};

export const useActivityTracker = (userId?: string | null) => {
  return useMemo(
    () => ({
      track: (event: Omit<ActivityLogPayload, 'session_id' | 'user_id'>) => {
        trackActivityEvent(event, userId ?? null);
      },
      flush: () => {
        flushQueue().catch(() => {})
      },
    }),
    [userId],
  );
};

export const initActivityTracker = () => {
  if (typeof window === 'undefined') return;

  window.addEventListener('beforeunload', () => {
    const queue = getQueue();
    if (!queue.length) return;

    const body = JSON.stringify({ activities: queue });
    const endpoint = `${API_URL}/activities/batch`;
    const blob = new Blob([body], { type: 'application/json' });
    if (navigator.sendBeacon) {
      navigator.sendBeacon(endpoint, blob);
    } else {
      fetch(endpoint, {
        method: 'POST',
        body,
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
      }).catch(() => {})
    }
  });

  sharedQueue = getQueue();
  if (sharedQueue.length >= BATCH_SIZE) {
    flushQueue().catch(() => {})
  } else {
    scheduleFlush();
  }
};
