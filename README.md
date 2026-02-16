# BRSA Tactical Dashboard

An ATAK-compatible mobile-first tactical dashboard for real-time signal identification and threat alerting. Acts as a **vendor-agnostic data layer** bridging raw sensor data and the Common Operating Picture (COP).

**Platform:** Android app (via Capacitor) — runs as a native app, not in a browser. Publishes to Google Play.

## Features

- **Permission levels (TS, S, C, U)** — Row and column-level classification; permissions propagate across joins (MAX) and unions (per-row)
- **Location-based access** — Physical location restricts what classification levels can be viewed (e.g. TS only in SCIF)
- **User-configurable inputs** — Organization defines available streams; users with clearance and location enable their own feeds
- **Tactical dashboard** — Real-time signal ID, threat alerting, simplified visuals to reduce cognitive load
- **Vendor-agnostic** — Pulls from Beast Plus, Tiger Pod, COTS sensors, EWPMT into a single interface

## Getting Started

```bash
npm install
npm run dev
```

Open in a browser for development. For the Android app:

```bash
npm run cap:sync      # Build web app and copy to Android
npm run cap:android   # Open in Android Studio
```

Then in Android Studio: build a signed APK/AAB and publish to Google Play.

**Requirements:** Android Studio with Android SDK. Set `ANDROID_HOME` or create `android/local.properties` with `sdk.dir=/path/to/android-sdk`.

## Project Structure

- `src/context/` — App state, permissions, streams
- `src/types/` — Classification levels, permission propagation
- `src/lib/permissions.ts` — Join/union permission logic
- `src/components/` — Dashboard, Streams, Settings, Layout

## Permission Model

1. **User clearance** — TS sees S,C,U; S sees C,U; etc.
2. **Location** — Max classification viewable depends on physical zone (SCIF for TS)
3. **Row/column** — Data cells inherit levels; joins use MAX; unions retain per-row level
