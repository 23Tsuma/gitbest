import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSavedItems, toggleSaved, SavedItem } from "../services/favorites";
import { X } from "lucide-react";

export default function SavedPage() {
  const [items, setItems] = useState<SavedItem[]>([]);

  useEffect(() => {
    setItems(getSavedItems());
  }, []);

  const remove = (it: SavedItem) => {
    toggleSaved(it); // toggles — removes
    setItems(getSavedItems());
  };

  return (
    <section className="min-h-screen py-28 bg-white text-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <h1 className="text-3xl font-black mb-4">My Saved Items</h1>
        <p className="text-sm text-slate-600 mb-6">Items you saved on this browser. No account needed.</p>

        {items.length === 0 ? (
          <div className="p-6 bg-slate-50 border border-slate-200 rounded-lg text-center">
            <p className="text-sm text-slate-700">You have no saved items yet.</p>
            <Link to="/stay" className="mt-4 inline-block text-sm font-bold text-[var(--brand-yellow)]">Browse stays</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {items.map((it) => (
              <div key={`${it.type}-${it.id}`} className="bg-white border border-slate-200 rounded-lg p-4 flex items-start justify-between">
                <div>
                  <div className="text-sm font-bold text-[var(--brand-black)]">{it.name ?? `${it.type} #${it.id}`}</div>
                  <div className="text-xs text-slate-600 mt-1">Type: {it.type}</div>
                </div>
                <div className="flex items-center gap-2">
                  {it.type === "property" ? (
                    <Link to={`/property/${it.id}`} className="text-sm text-[var(--brand-yellow)] font-semibold">View</Link>
                  ) : (
                    <span className="text-sm text-slate-600">—</span>
                  )}
                  <button onClick={() => remove(it)} className="p-2 rounded-full bg-white border border-slate-200 hover:bg-slate-50">
                    <X className="w-4 h-4 text-slate-600" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
