# 🔥 Fire Rescue Command Center V6 — Android APK

100% Offline-First, Bilingual (**Arabic RTL** & **English LTR**) Industrial Emergency Response platform — rebuilt with a modern **React 18 + TypeScript + Vite** stack, packaged as a native Android APK (Capacitor).

> **V6 rewrite:** the legacy monolithic Vanilla JS app (archived in `Katakouri/fire-apk`) was rebuilt as a modular React application.

## ✨ What's new in V6

- **Modern stack:** React 18 + TypeScript + Vite, Tailwind CSS design system (dark / light / high-contrast themes)
- **Professional dashboard:** KPI cards, weekly-incident bar chart, shift-readiness donut (Recharts), live clock & current-shift badge
- **BA entry-control board:** entry/exit tracking with live progress, due-out estimates (⅓ cylinder reserve), MAYDAY & overdue escalation — pure, unit-tested logic (`src/modules/ba`)
- **4-platoon continental rotation (A/B/C/D):** 2 day → 2 night → 4 off, unit-tested (`src/modules/shifts`)
- **Tactical map:** MapLibre GL with toggleable overlay layers (hydrants, stations, hazards, apparatus, sectors, incidents)
- **Offline-first PWA:** Workbox service worker via `vite-plugin-pwa`, IndexedDB storage (Dexie), JSON backup/restore, CSV export
- **Code splitting:** heavy routes (map, charts) lazy-load — main bundle ~92 KB gzip
- **Testing:** Vitest unit tests for shift-rotation and BA-board rules

## 🗂 Repository layout

```
web/          V6 React app (Vite + TS)
android/      Capacitor Android project
```

## 🛠️ Develop & build

```bash
# Web app
cd web
npm install
npm run dev        # dev server
npm run test       # unit tests
npm run build      # production build → web/dist

# Android APK (from repo root)
npm install
npm run build:apk  # builds web, cap sync, assembles debug APK
```

The debug APK lands in `android/app/build/outputs/apk/debug/app-debug.apk`.
Release signing is intentionally left to the repo owner: create a keystore
(`keytool -genkeypair …`), place `keystore.properties` next to it (see
`android/keystore.properties.template`), and wire a `signingConfigs.release`
block into `android/app/build.gradle` — both files are gitignored.

## 📲 Build artifacts

Builds produce `android/app/build/outputs/apk/debug/app-debug.apk`.
(The legacy V5 APK remains available in the archived `Katakouri/fire-apk` repo.)
