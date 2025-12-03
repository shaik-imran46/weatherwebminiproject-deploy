"use client";

import { FormEvent } from "react";

type Props = {
  value: string;
  onSearch: (value: string) => void;
  onUseCurrentLocation: () => void;
  loading: boolean;
};

export default function WeatherSearch({
  value,
  onSearch,
  onUseCurrentLocation,
  loading
}: Props) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    const q = (formData.get("q") as string) || "";
    if (q.trim()) {
      onSearch(q.trim());
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col items-stretch gap-3 md:flex-row"
    >
      <button
        type="button"
        onClick={onUseCurrentLocation}
        className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-400/60 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-100 transition hover:bg-emerald-500/30 hover:shadow-glow md:px-4 md:text-sm"
      >
        📍 Current Location
      </button>

      <div className="flex flex-1 items-center overflow-hidden rounded-2xl border border-sky-400/60 bg-slate-950/80 shadow-inner">
        <input
          name="q"
          defaultValue={value}
          placeholder="Search city / state / local place (e.g., Hyderabad, New York, Tokyo)"
          className="flex-1 bg-transparent px-3 py-2 text-xs outline-none placeholder:text-slate-500 md:px-4 md:py-2.5 md:text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="h-full border-l border-sky-500/60 bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60 md:text-sm"
        >
          {loading ? "Loading..." : "Search"}
        </button>
      </div>
    </form>
  );
}
