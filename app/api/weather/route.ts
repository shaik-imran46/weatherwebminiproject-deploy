import { NextRequest, NextResponse } from "next/server";

/**
 * This API route uses the free Open-Meteo API.
 * No API key is required.
 *
 * 1) Geocoding: https://geocoding-api.open-meteo.com/v1/search?name=Hyderabad&count=1
 * 2) Forecast:  https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..
 */

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const latParam = searchParams.get("lat");
  const lonParam = searchParams.get("lon");

  try {
    let lat: number | null = latParam ? Number(latParam) : null;
    let lon: number | null = lonParam ? Number(lonParam) : null;
    let resolvedName: string | null = q;

    if (!q && (lat === null || lon === null)) {
      return NextResponse.json(
        { error: "Please provide ?q=city or ?lat=..&lon=.." },
        { status: 400 }
      );
    }

    // If we don't have coordinates, geocode the text query
    if ((lat === null || lon === null) && q) {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          q
        )}&count=1&language=en&format=json`
      );

      if (!geoRes.ok) {
        throw new Error("Failed to geocode location");
      }

      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        return NextResponse.json(
          { error: "Location not found" },
          { status: 404 }
        );
      }

      const first = geoData.results[0];
      lat = first.latitude;
      lon = first.longitude;
      resolvedName = `${first.name}${first.country ? ", " + first.country : ""}`;
    }

    if (lat === null || lon === null) {
      return NextResponse.json(
        { error: "Unable to resolve coordinates" },
        { status: 400 }
      );
    }

    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lon),
      timezone: "auto",
      current:
        "temperature_2m,relative_humidity_2m,pressure_msl,wind_speed_10m,visibility",
      daily:
        "temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max"
    });

    const forecastRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?${params.toString()}`
    );

    if (!forecastRes.ok) {
      throw new Error("Failed to fetch weather data");
    }

    const forecastData = await forecastRes.json();

    const current = forecastData.current;
    const daily = forecastData.daily;

    // Normalize into a shape similar to the previous OpenWeather-based structure
    const normalized = {
      location: {
        name: resolvedName || "Current Location",
        lat,
        lon
      },
      timezone: forecastData.timezone,
      current: {
        temp: current.temperature_2m,
        humidity: current.relative_humidity_2m,
        wind_speed: current.wind_speed_10m,
        pressure: current.pressure_msl,
        visibility: current.visibility,
        // There is no direct description; we create a simple one.
        description: `Feels like ${current.temperature_2m.toFixed(
          1
        )}°C with ${current.relative_humidity_2m}% humidity.`,
        sunrise: daily.sunrise ? new Date(daily.sunrise[0]).getTime() / 1000 : 0,
        sunset: daily.sunset ? new Date(daily.sunset[0]).getTime() / 1000 : 0
      },
      daily: [] as any[]
    };

    const daysCount = daily.time.length;

    for (let i = 0; i < Math.min(daysCount, 7); i++) {
      const dt = new Date(daily.time[i]).getTime() / 1000;

      normalized.daily.push({
        dt,
        sunrise: daily.sunrise ? new Date(daily.sunrise[i]).getTime() / 1000 : dt,
        sunset: daily.sunset ? new Date(daily.sunset[i]).getTime() / 1000 : dt,
        temp: {
          day:
            (daily.temperature_2m_max[i] + daily.temperature_2m_min[i]) / 2,
          min: daily.temperature_2m_min[i],
          max: daily.temperature_2m_max[i]
        },
        description: `Chance of rain ${daily.precipitation_probability_max?.[i] ?? 0}%`,
        humidity: normalized.current.humidity, // approximated
        wind_speed: normalized.current.wind_speed, // approximated
        pressure: normalized.current.pressure // approximated
      });
    }

    return NextResponse.json(normalized);
  } catch (error: any) {
    console.error(error);
    return NextResponse.json(
      { error: error?.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
