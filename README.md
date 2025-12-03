# Weather + Voice Assistant (Next.js + TypeScript, Open-Meteo)

This project is a responsive weather dashboard built with **Next.js (App Router) + TypeScript + Tailwind CSS**.

It uses **Open-Meteo** (free, no API key needed) for global weather and forecast.

## Features

- Search weather for any **city / state / place** in the world.
- Uses **Open-Meteo** for:
  - Current temperature
  - Visibility, humidity, wind speed, air pressure
  - Sunrise & sunset
  - 7-day forecast with date & time
- **Current location** button using browser geolocation.
- **Voice assistant** in **English / Hindi / Telugu** using Web Speech API:
  - Speak a city name
  - Hear back the latest weather summary in selected language
- Separate **Team** page with 3 thick-bordered cards to describe each member&apos;s role.
- Modern, glassmorphism UI with Tailwind CSS.

## Setup

1. Extract the zip into a folder, open it in VS Code.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the dev server:

   ```bash
   npm run dev
   ```

4. Visit:

   - `http://localhost:3000` → weather dashboard  
   - `http://localhost:3000/team` → team page

There is **no API key or .env file required**.
