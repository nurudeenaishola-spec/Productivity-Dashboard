# 🚀 Apex Space — Productivity Dashboard

[![Live Demo](https://img.shields.io/badge/Live_App-Netlify-00C7B7?logo=netlify&logoColor=white)](https://my-productivity-hub-2026.netlify.app/)
[![PWA Ready](https://img.shields.io/badge/PWA-Offline_Ready-purple)](manifest.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A sleek, gamified student & developer web dashboard built to help you plan, focus, and execute your goals with ease. Designed with a glassmorphic dark UI, responsive grid layout, offline PWA support, and persistent `localStorage` state.

<p align="center">
  <img src="assets/preview.png" alt="Apex Space Productivity Dashboard Preview" width="100%">
</p>

---

## ✨ Features

- **1-Click Guest / Demo Access:** Launch directly into the workspace via **Continue as Guest / Demo** or `?demo=1`, plus local email sign-in/sign-up using Web Crypto **SHA-256** credential hashing.
- **Gamified Productivity Score & Streak:** Dynamic SVG completion ring synced across tasks and weekly habits, plus daily streak tracking and XP panel.
- **Core Productivity Suite:**
  - Interactive Monthly Calendar & Today's Schedule manager
  - Persistent Task Manager with priority levels (`High`, `Medium`, `Low`)
  - Weekly Habit Tracker with 7-day completion toggles
  - Focus Timer & Web Audio Alarm with desktop notifications
  - Quick Notes & Daily Motivation quote rotator
  - Health & Wellness tracker (Hydration, Steps, 20-20-20 Vision break timer, Mood check-in)
  - Live Weather widget (Open-Meteo API with Ile-Ife fallback & offline resilience)
  - Built-in **5.0 Scale CGPA Calculator** modal
- **Themes, Backup & PWA:** 4 switchable ambience themes, **JSON Export/Import** data backup, `manifest.json`, and offline service worker (`sw.js`).

---

## 🛠️ Tech Stack

- **Frontend:** HTML5, Tailwind CSS, Custom Glassmorphism CSS, Vanilla JavaScript (ES6+), Lucide Icons
- **APIs & Web Platform:** Open-Meteo Weather API, Web Crypto API (SHA-256), Web Audio API, Service Workers & Web App Manifest
- **Deployment:** Netlify

---

## 🌐 Live Links

- **Live Web App:** [https://my-productivity-hub-2026.netlify.app/](https://my-productivity-hub-2026.netlify.app/)
- **GitHub Repository:** [https://github.com/nurudeenaishola-spec/Productivity-Dashboard](https://github.com/nurudeenaishola-spec/Productivity-Dashboard)

---

## 📱 Getting Started Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/nurudeenaishola-spec/Productivity-Dashboard.git
   cd Productivity-Dashboard
   ```

2. Start a static server (needed for ES modules & PWA service worker):
   ```bash
   python3 -m http.server 8080
   ```

3. Open `http://localhost:8080/?demo=1` in your browser (or click **Continue as Guest / Demo** on the sign-in card).

> **Optional Firebase Auth:** Copy `js/firebase-config.example.js` to `js/firebase-config.js` and add your Firebase credentials if deploying cloud OAuth.
