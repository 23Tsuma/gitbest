export type SavedItem = { id: string; type: string; name?: string };

const STORAGE_KEY = "mums_saves";

export function getSavedItems(): SavedItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SavedItem[];
  } catch {
    return [];
  }
}

export function isSaved(type: string, id: string) {
  return getSavedItems().some((s) => s.type === type && s.id === id);
}

export function toggleSaved(item: SavedItem) {
  const items = getSavedItems();
  const exists = items.findIndex((i) => i.type === item.type && i.id === item.id);
  if (exists >= 0) {
    items.splice(exists, 1);
  } else {
    items.unshift(item);
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore
  }
  return items;
}

export function clearSaved() {
  localStorage.removeItem(STORAGE_KEY);
}
