import { normalizeProfile } from "./profile";
import type { ResumeProfile, ResumeProfileEntry, ResumeProfileLibrary, SiteCorrections } from "./types";

const PROFILE_KEY = "resumeProfile";
const PROFILE_LIBRARY_KEY = "resumeProfileLibrary";
const CORRECTIONS_KEY = "matchCorrections";

async function localGet<T>(key: string): Promise<T | undefined> {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    const result = await chrome.storage.local.get(key);
    return result[key] as T | undefined;
  }
  const raw = localStorage.getItem(key);
  return raw ? JSON.parse(raw) as T : undefined;
}

async function localSet(key: string, value: unknown): Promise<void> {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    await chrome.storage.local.set({ [key]: value });
    return;
  }
  localStorage.setItem(key, JSON.stringify(value));
}

const makeId = () => globalThis.crypto?.randomUUID?.() ?? `profile-${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function createProfileEntry(name = "新档案", profile?: ResumeProfile): ResumeProfileEntry {
  const now = new Date().toISOString();
  return { id: makeId(), name: name.trim() || "未命名档案", profile: normalizeProfile(profile as never), createdAt: now, updatedAt: now };
}

export function normalizeProfileLibrary(raw?: Partial<ResumeProfileLibrary>, legacyProfile?: ResumeProfile): ResumeProfileLibrary {
  const profiles = Array.isArray(raw?.profiles) ? raw.profiles.map((entry) => ({
    ...entry,
    id: entry.id || makeId(),
    name: entry.name?.trim() || "未命名档案",
    profile: normalizeProfile(entry.profile as never),
    createdAt: entry.createdAt || new Date().toISOString(),
    updatedAt: entry.updatedAt || entry.profile?.updatedAt || new Date().toISOString()
  })) : [];
  if (!profiles.length) profiles.push(createProfileEntry("默认档案", legacyProfile));
  const activeProfileId = profiles.some((entry) => entry.id === raw?.activeProfileId) ? raw!.activeProfileId! : profiles[0].id;
  return { schemaVersion: 1, activeProfileId, profiles };
}

export async function loadProfileLibrary(): Promise<ResumeProfileLibrary> {
  const raw = await localGet<ResumeProfileLibrary>(PROFILE_LIBRARY_KEY);
  if (raw) return normalizeProfileLibrary(raw);
  const legacy = await localGet<ResumeProfile>(PROFILE_KEY);
  const migrated = normalizeProfileLibrary(undefined, legacy);
  await saveProfileLibrary(migrated);
  return migrated;
}

export async function saveProfileLibrary(library: ResumeProfileLibrary): Promise<void> {
  const normalized = normalizeProfileLibrary(library);
  await localSet(PROFILE_LIBRARY_KEY, normalized);
  const active = normalized.profiles.find((entry) => entry.id === normalized.activeProfileId)!;
  await localSet(PROFILE_KEY, active.profile);
}

export async function setActiveProfile(profileId: string): Promise<ResumeProfileLibrary> {
  const library = await loadProfileLibrary();
  if (!library.profiles.some((entry) => entry.id === profileId)) return library;
  const next = { ...library, activeProfileId: profileId };
  await saveProfileLibrary(next);
  return next;
}

export async function loadProfile(profileId?: string): Promise<ResumeProfile> {
  const library = await loadProfileLibrary();
  return library.profiles.find((entry) => entry.id === (profileId ?? library.activeProfileId))?.profile ?? library.profiles[0].profile;
}

export async function saveProfile(profile: ResumeProfile, profileId?: string): Promise<void> {
  const library = await loadProfileLibrary();
  const targetId = profileId ?? library.activeProfileId;
  const now = new Date().toISOString();
  const nextProfile = { ...profile, updatedAt: now };
  const profiles = library.profiles.map((entry) => entry.id === targetId ? { ...entry, profile: nextProfile, updatedAt: now } : entry);
  await saveProfileLibrary({ ...library, activeProfileId: targetId, profiles });
}

export async function clearProfile(): Promise<void> {
  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    await chrome.storage.local.remove([PROFILE_KEY, PROFILE_LIBRARY_KEY]);
  } else {
    localStorage.removeItem(PROFILE_KEY);
    localStorage.removeItem(PROFILE_LIBRARY_KEY);
  }
}

export async function loadCorrections(): Promise<SiteCorrections> {
  return (await localGet<SiteCorrections>(CORRECTIONS_KEY)) ?? {};
}

export async function saveCorrection(site: string, fingerprint: string, fieldKey: string): Promise<void> {
  const all = await loadCorrections();
  all[site] ??= {};
  all[site][fingerprint] = { fieldKey, updatedAt: new Date().toISOString() };
  await localSet(CORRECTIONS_KEY, all);
}
