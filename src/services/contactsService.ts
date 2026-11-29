import { MOCK_CONTACTS } from '../data/mockData';
import { Contact } from '../types/chat';
import { getItem, removeItem, setItem, STORAGE_KEYS } from './storageService';

const REMOTE_USERS_URL = 'https://jsonplaceholder.typicode.com/users';
const AVATAR_SHADES = ['#262626', '#333333', '#3F3F3F', '#4A4A4A', '#525252'];

interface JsonPlaceholderUser {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  website?: string;
  address?: { city?: string };
  company?: { name?: string; catchPhrase?: string };
}

interface CachedContactsPayload {
  fetchedAt: number;
  contacts: Contact[];
}

export interface ContactsFetchResult {
  contacts: Contact[];
  source: 'remote' | 'cache' | 'mock';
  fetchedAt: number | null;
  error: string | null;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function mapRemoteUser(user: JsonPlaceholderUser, index: number): Contact {
  return {
    id: `remote-${user.id}`,
    name: user.name,
    username: user.username.toLowerCase(),
    about: user.company?.catchPhrase || 'Synced from directory',
    initials: getInitials(user.name),
    avatarColor: AVATAR_SHADES[index % AVATAR_SHADES.length],
    email: user.email,
    phone: user.phone,
    company: user.company?.name,
    city: user.address?.city,
    website: user.website,
    lastSeen: user.address?.city ? `From ${user.address.city}` : 'Directory contact',
    isRemote: true,
  };
}

export async function getCachedContacts(): Promise<CachedContactsPayload | null> {
  const cached = await getItem<unknown>(STORAGE_KEYS.CACHED_CONTACTS);
  if (
    cached &&
    typeof cached === 'object' &&
    typeof (cached as CachedContactsPayload).fetchedAt === 'number' &&
    Array.isArray((cached as CachedContactsPayload).contacts)
  ) {
    return cached as CachedContactsPayload;
  }
  return null;
}

export async function clearCachedContacts(): Promise<void> {
  await removeItem(STORAGE_KEYS.CACHED_CONTACTS);
}

export async function fetchContactsWithFallback(): Promise<ContactsFetchResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const response = await fetch(REMOTE_USERS_URL, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const raw: unknown = await response.json();
    if (!Array.isArray(raw)) {
      throw new Error('Unexpected response format');
    }

    const mapped = raw
      .filter(
        (u): u is JsonPlaceholderUser =>
          u !== null &&
          typeof u === 'object' &&
          typeof (u as JsonPlaceholderUser).id === 'number' &&
          typeof (u as JsonPlaceholderUser).name === 'string'
      )
      .map(mapRemoteUser);

    if (mapped.length === 0) {
      throw new Error('Empty contacts directory');
    }

    const payload: CachedContactsPayload = { fetchedAt: Date.now(), contacts: mapped };
    await setItem(STORAGE_KEYS.CACHED_CONTACTS, payload);

    return {
      contacts: mapped,
      source: 'remote',
      fetchedAt: payload.fetchedAt,
      error: null,
    };
  } catch (err) {
    const message =
      err instanceof Error && err.name === 'AbortError'
        ? 'Request timed out'
        : err instanceof Error
        ? err.message
        : 'Network unavailable';

    const cached = await getCachedContacts();
    if (cached && cached.contacts.length > 0) {
      return {
        contacts: cached.contacts,
        source: 'cache',
        fetchedAt: cached.fetchedAt,
        error: `Unable to reach directory (${message}). Showing cached contacts.`,
      };
    }

    return {
      contacts: MOCK_CONTACTS,
      source: 'mock',
      fetchedAt: null,
      error: `Unable to reach directory (${message}). Showing local sample contacts.`,
    };
  } finally {
    clearTimeout(timeout);
  }
}
