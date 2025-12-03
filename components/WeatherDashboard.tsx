"use client";

import { useEffect, useState } from "react";
import WeatherSearch from "./WeatherSearch";
import ForecastList from "./ForecastList";
import VoiceAssistant from "./VoiceAssistant";

type CurrentWeather = {
  temp: number;
  humidity: number;
  wind_speed: number;
  pressure: number;
  visibility: number;
  sunrise: number;
  sunset: number;
  description: string;
};

type DailyWeather = {
  dt: number;
  sunrise: number;
  sunset: number;
  temp: { day: number; min: number; max: number };
  description: string;
  humidity: number;
  wind_speed: number;
  pressure: number;
};

type WeatherResponse = {
  location: {
    name: string;
    lat: number;
    lon: number;
  };
  timezone: string;
  current: CurrentWeather;
  daily: DailyWeather[];
};

export default function WeatherDashboard() {
  const [query, setQuery] = useState("Hyderabad");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<WeatherResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchWeather = async (opts?: { q?: string; lat?: number; lon?: number }) => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (opts?.q) params.set("q", opts.q);
      if (opts?.lat != null && opts?.lon != null) {
        params.set("lat", String(opts.lat));
        params.set("lon", String(opts.lon));
      }

      const res = await fetch(`/api/weather?${params.toString()}`);
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Failed to fetch weather");
      }

      setData(json);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather({ q: query });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (value: string) => {
    setQuery(value);
    fetchWeather({ q: value });
  };

  const handleUseCurrentLocation = () => {
    if (!("geolocation" in navigator)) {
      setError("Geolocation is not supported in this browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeather({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      },
      () => {
        setError("Unable to access your current location");
      }
    );
  };

  const now = data?.current;
  const today = data?.daily?.[0];

  return (
    <main className="space-y-6">
      <section className="rounded-3xl border border-sky-400/40 bg-slate-900/70 p-4 shadow-glow backdrop-blur-xl md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-sky-300">
              Real-time Weather (Open-Meteo)
            </p>
            <h2 className="text-xl font-semibold md:text-2xl">
              {data?.location?.name || "Loading location..."}
            </h2>
            <p className="text-xs text-slate-300 md:text-sm">
              Type any city / state / place in the world. Or use your current
              GPS location with one click.
            </p>
          </div>

          <WeatherSearch
            value={query}
            onSearch={handleSearch}
            onUseCurrentLocation={handleUseCurrentLocation}
            loading={loading}
          />
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <article className="md:col-span-2 rounded-3xl border border-sky-400/40 bg-slate-900/80 p-5 shadow-xl backdrop-blur-xl">
          {loading && (
            <div className="flex h-40 items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-sky-400 border-t-transparent" />
            </div>
          )}

          {!loading && error && (
            <div className="text-sm text-rose-300">⚠️ {error}</div>
          )}

          {!loading && !error && now && today && (
            <div className="space-y-6">
              <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-emerald-400 text-3xl shadow-glow">
                    {now.temp <= 10
                      ? "❄️"
                      : now.temp <= 20
                      ? "⛅"
                      : now.temp <= 30
                      ? "🌤️"
                      : "☀️"}
                  </div>
                  <div>
                    <p className="text-sm text-slate-300">
                      {new Date().toLocaleString(undefined, {
                        weekday: "long",
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </p>
                    <p className="text-4xl font-semibold md:text-5xl">
                      {Math.round(now.temp)}°C
                    </p>
                    <p className="text-sm text-slate-200">{now.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs md:text-sm">
                  <div className="rounded-2xl bg-slate-800/70 px-3 py-2">
                    <p className="text-slate-300">Humidity</p>
                    <p className="text-lg font-semibold">{now.humidity}%</p>
                  </div>
                  <div className="rounded-2xl bg-slate-800/70 px-3 py-2">
                    <p className="text-slate-300">Wind Speed</p>
                    <p className="text-lg font-semibold">
                      {now.wind_speed.toFixed(1)} m/s
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-800/70 px-3 py-2">
                    <p className="text-slate-300">Visibility</p>
                    <p className="text-lg font-semibold">
                      {(now.visibility / 1000).toFixed(1)} km
                    </p>
                  </div>
                  <div className="rounded-2xl bg-slate-800/70 px-3 py-2">
                    <p className="text-slate-300">Air Pressure</p>
                    <p className="text-lg font-semibold">
                      {Math.round(now.pressure)} hPa
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-2xl bg-slate-800/70 px-4 py-3 text-sm">
                  <p className="mb-1 text-slate-300">Sunrise</p>
                  <p className="text-lg font-semibold">
                    {new Date(now.sunrise * 1000).toLocaleTimeString(undefined, {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-800/70 px-4 py-3 text-sm">
                  <p className="mb-1 text-slate-300">Sunset</p>
                  <p className="text-lg font-semibold">
                    {new Date(now.sunset * 1000).toLocaleTimeString(undefined, {
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </p>
                </div>
              </div>
            </div>
          )}
        </article>

        <aside className="rounded-3xl border border-emerald-400/40 bg-slate-900/80 p-4 shadow-xl backdrop-blur-xl">
          <VoiceAssistant
            onAskWeather={(text) => handleSearch(text)}
            latestWeather={data}
          />
        </aside>
      </section>

      <section className="rounded-3xl border border-violet-400/40 bg-slate-900/80 p-5 shadow-xl backdrop-blur-xl">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-lg font-semibold md:text-xl">
            📅 Next 7 Days Forecast
          </h3>
          <p className="text-xs text-slate-300">
            Scroll horizontally on mobile to see all days.
          </p>
        </div>
        <ForecastList daily={data?.daily || []} loading={loading} />
      </section>
    </main>
  );
}
