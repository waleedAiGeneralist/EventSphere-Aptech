import { expos } from '../data/expos';
import { exhibitors } from '../data/exhibitors';
import { sessions } from '../data/sessions';
import { booths } from '../data/booths';

const cache = new Map();
const BOOTH_STATUSES = ['available', 'reserved', 'occupied', 'maintenance'];

function pickArray(json, keys) {
  if (Array.isArray(json)) return json;
  if (!json || typeof json !== 'object') return null;
  for (const key of keys) {
    if (Array.isArray(json[key])) return json[key];
  }
  if (Array.isArray(json.data)) return json.data;
  return null;
}

async function fetchJson(path, ms = 1200) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const response = await fetch(path, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) throw new Error(String(response.status));
    const type = response.headers.get('content-type') || '';
    if (type.includes('text/html')) throw new Error('html');
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function normalizeExpo(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = raw.id || raw._id;
  const title = raw.title || raw.name;
  if (id == null || !title) return null;
  const startDate = raw.startDate || raw.start || raw.date || '';
  return {
    id: String(id),
    title: String(title),
    theme: raw.theme || 'General',
    startDate,
    endDate: raw.endDate || raw.end || startDate,
    location: raw.location || raw.venue || 'Venue to be announced',
    city: raw.city || '',
    status: raw.status || 'upcoming',
    description: raw.description || '',
  };
}

function normalizeExhibitor(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = raw.id || raw._id;
  const name = raw.name || raw.company;
  if (id == null || !name) return null;
  const products = Array.isArray(raw.products)
    ? raw.products.map((item) => (typeof item === 'string' ? item : item?.name)).filter(Boolean)
    : [];
  return {
    id: String(id),
    expoId: String(raw.expoId || raw.expo || ''),
    name: String(name),
    category: raw.category || 'General',
    tagline: raw.tagline || '',
    description: raw.description || raw.about || '',
    products,
    boothId: raw.boothId || raw.booth || '',
    email: raw.email || '',
    phone: raw.phone || '',
    website: raw.website || '',
  };
}

function normalizeSession(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = raw.id || raw._id;
  const title = raw.title || raw.name;
  if (id == null || !title) return null;
  return {
    id: String(id),
    expoId: String(raw.expoId || raw.expo || ''),
    title: String(title),
    topic: raw.topic || raw.track || '',
    speaker: raw.speaker || raw.speakerName || '',
    speakerTitle: raw.speakerTitle || raw.speakerRole || '',
    location: raw.location || raw.room || '',
    start: raw.start || raw.startTime || '',
    end: raw.end || raw.endTime || '',
  };
}

function normalizeBooth(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = raw.id || raw.code || raw.boothId;
  if (id == null) return null;
  const status = BOOTH_STATUSES.includes(raw.status) ? raw.status : 'available';
  return {
    id: String(id),
    expoId: String(raw.expoId || raw.expo || ''),
    hall: raw.hall || 'Hall',
    row: Number(raw.row) || 1,
    col: Number(raw.col) || 1,
    status,
    exhibitorId: raw.exhibitorId ? String(raw.exhibitorId) : null,
  };
}

function loadCollection(key, path, keys, mock, normalize) {
  if (!cache.has(key)) {
    cache.set(
      key,
      (async () => {
        try {
          const json = await fetchJson(path);
          const list = pickArray(json, keys);
          if (!list) throw new Error('shape');
          const data = list.map(normalize).filter(Boolean);
          if (!data.length && list.length) throw new Error('unmapped');
          return { data, source: 'api' };
        } catch {
          return { data: mock, source: 'mock' };
        }
      })(),
    );
  }
  return cache.get(key);
}

export function getExpos() {
  return loadCollection('expos', '/api/expos', ['expos', 'events'], expos, normalizeExpo);
}

export function getExhibitors() {
  return loadCollection('exhibitors', '/api/exhibitors', ['exhibitors'], exhibitors, normalizeExhibitor);
}

export function getSessions() {
  return loadCollection('sessions', '/api/sessions', ['sessions', 'schedule'], sessions, normalizeSession);
}

export function getBooths() {
  return loadCollection('booths', '/api/booths', ['booths', 'stands'], booths, normalizeBooth);
}

export async function sendFeedback(payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    const response = await fetch('/api/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) {
      const error = new Error('Feedback service unavailable');
      error.status = response.status;
      throw error;
    }
    const type = response.headers.get('content-type') || '';
    if (type.includes('text/html')) throw new Error('Feedback service unavailable');
    return true;
  } finally {
    clearTimeout(timer);
  }
}
