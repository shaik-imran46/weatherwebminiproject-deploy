"use client";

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

type Props = {
  daily: DailyWeather[];
  loading: boolean;
};

export default function ForecastList({ daily, loading }: Props) {
  if (loading) {
    return (
      <div className="flex h-28 items-center justify-center text-sm text-slate-300">
        Fetching forecast...
      </div>
    );
  }

  if (!daily || daily.length === 0) {
    return (
      <div className="text-sm text-slate-300">
        Search for a location to see the 7-day forecast.
      </div>
    );
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {daily.slice(0, 7).map((day) => {
        const date = new Date(day.dt * 1000);
        return (
          <article
            key={day.dt}
            className="min-w-[180px] rounded-2xl bg-slate-950/80 p-3 text-xs shadow-lg ring-1 ring-violet-500/40"
          >
            <p className="text-[0.7rem] uppercase tracking-wide text-slate-400">
              {date.toLocaleDateString(undefined, {
                weekday: "short",
                month: "short",
                day: "numeric"
              })}
            </p>
            <div className="mt-1 flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-emerald-400 text-lg">
                {day.temp.day <= 10
                  ? "❄️"
                  : day.temp.day <= 20
                  ? "⛅"
                  : day.temp.day <= 30
                  ? "🌤️"
                  : "☀️"}
              </div>
              <div>
                <p className="text-sm font-semibold">
                  {Math.round(day.temp.day)}°C
                </p>
                <p className="text-[0.7rem] text-slate-300">
                  {Math.round(day.temp.min)}° / {Math.round(day.temp.max)}°C
                </p>
              </div>
            </div>
            <p className="mt-1 line-clamp-2 text-[0.7rem] text-slate-300">
              {day.description}
            </p>

            <div className="mt-2 grid grid-cols-2 gap-1 text-[0.65rem] text-slate-300">
              <p>💧 {day.humidity}%</p>
              <p>💨 {day.wind_speed.toFixed(1)} m/s</p>
              <p>🧭 {Math.round(day.pressure)} hPa</p>
              <p>
                🌅{" "}
                {new Date(day.sunrise * 1000).toLocaleTimeString(undefined, {
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </p>
              <p>
                🌇{" "}
                {new Date(day.sunset * 1000).toLocaleTimeString(undefined, {
                  hour: "2-digit",
                  minute: "2-digit"
                })}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
